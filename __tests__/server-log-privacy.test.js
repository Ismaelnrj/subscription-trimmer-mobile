/* THE SERVER'S LOG HOLDS NO EMAIL ADDRESS AND NO ROW. Found 2026-12-31 by
   reading the log of the real server after a run of bad requests: a database
   error was printed with every field, and PostgreSQL's `detail` quotes the row. */
const fs = require("fs");
const path = require("path");

const SRC = fs.readFileSync(path.join(__dirname, "..", "backend", "server.js"), "utf8");
const a = SRC.indexOf("const EMAIL_IN_TEXT = ");
const { logSafe } = new Function(`${SRC.slice(a, SRC.indexOf("\n}\n", a) + 2)} return { logSafe };`)();

describe("logSafe", () => {
  const pgError = Object.assign(new Error('duplicate key value violates unique constraint "users_email_key"'), {
    code: "23505", table: "users", constraint: "users_email_key",
    detail: "Key (email)=(person@example.test) already exists.",
    where: "COPY users, line 1", parameters: ["person@example.test", "$2a$10$hash"],
  });

  it("keeps what fixes the problem", () => {
    const out = logSafe(pgError);
    expect(out).toContain('unique constraint "users_email_key"');
    expect(out).toContain("server-log-privacy.test.js"); // the stack
    expect(out).toContain("code=23505 table=users constraint=users_email_key");
  });
  it("and leaves out the row", () => {
    expect(logSafe(pgError)).not.toMatch(/person@|already exists|\$2a\$/);
    const notNull = Object.assign(new Error('null value in column "name" violates not-null constraint'), {
      code: "23502", column: "name", detail: "Failing row contains (1, o, person@example.test, null, $2a$10$hash).",
    });
    expect(logSafe(notNull)).not.toMatch(/Failing row|person@|\$2a\$/);
  });
  it("masks an address inside a message, as Brevo's refusals carry", () => {
    expect(logSafe(new Error("Contact some.one+tag@mail.example.co.uk is blocked"))).toContain("Contact [email] is blocked");
  });
  it("leaves file paths readable and never throws on an odd value", () => {
    expect(logSafe({ stack: "Error\n at x (/app/node_modules/@sentry/node/build/i.js:1:2)" })).toContain("/app/node_modules/@sentry/node/build/i.js:1:2");
    for (const odd of [undefined, null, "text", 5, {}]) expect(typeof logSafe(odd)).toBe("string");
  });
});

describe("every log call in server.js", () => {
  // The call's own arguments, by counting brackets, so the code around it is not judged.
  const calls = [...SRC.matchAll(/console\.(log|warn|error|info)\(/g)].map((m) => {
    let depth = 0;
    let end = m.index + m[0].length - 1;
    for (; end < SRC.length; end++) {
      if (SRC[end] === "(") depth++;
      else if (SRC[end] === ")" && --depth === 0) break;
    }
    return SRC.slice(m.index, end + 1);
  });

  it("prints no caught error as it came", () => {
    expect(calls.length).toBeGreaterThan(30);
    expect(calls.filter((c) => /[(,]\s*(e|err|error)\)$/.test(c))).toEqual([]);
  });
  it("prints no address, body or header", () => {
    const personal = /\.email\b|\$\{email\}|,\s*email\b|req\.(body|headers|query)|password_hash/;
    expect(calls.filter((c) => personal.test(c))).toEqual([]);
    expect(calls.filter((c) => /\$\{to\}/.test(c))).toEqual([]);
  });
});
