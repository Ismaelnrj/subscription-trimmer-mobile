# Voices: provenance

## The cast now (2026-12-14, second pass)

ElevenLabs voices through vidIQ's voiceover tool (`vidiq_voiceover_generate`). The accent of each
voice is the provider's own label from `vidiq_voiceover_list_voices`, not a guess.

| Role | Voice (vidIQ voice id) | Provider's label | Direction given |
|---|---|---|---|
| The Trial | Alice `Xb7hH8MSUJpSbSDYk0k2` | British, female, "clear, engaging educator" | [cheerfully], [proudly], [sweetly] |
| The Wallet (A), and B's whisper | Lily `pFZP5JQG7iQjIQuC4Bku` | British, female, "velvety actress" | [suspicious], [sighs]; [whispers], [softly] in B |
| The Streamer | Daniel `onwK4e9ZLuTAKqWW03F9` | British, male, "steady broadcaster" | [dryly] |
| The Gym | Brian `nPczCjzI2devNBz1zQrb` | American, male, "deep, resonant" | [tired] |
| The narrator (C, and the closing line of all three) | George `JBFqnCBsd6RMkjVDRZzb` | British, male, "warm, captivating storyteller" | [relieved], [deadpan] on two lines |

Only four voices in the list are labelled British (George, Daniel, Alice, Lily). A needs four
characters plus the narrator's closing line, so the Gym is the one American: a gym card is the
one member of the committee for whom that is in character.

A's lines were made as ONE dialogue (job `job_1912c3d4-e0ae-4ff2-b1b1-4a0fc0e8878c`, voiceover
`0b33a06c-88fe-4bc9-ae3c-c378b1a1f000`, 2 credits), so the characters answer each other in one
take; vidIQ returns each turn's start and length, and each turn was cut out at those times. A cut
turn can begin with the last syllable of the turn before it (0.08 to 0.24 s): that blip is cut.
The narrator's lines were made as one job with a file per line (job
`job_d46ab647-c796-4841-99fe-e01934992db2`, voiceover `369304cb-6359-45f9-b997-78096c6f8b2f`, 14
credits). B's whispered lines, added when B was rebuilt backwards, were one more job with a file per
line (job `job_a64b5a48-e530-499d-88f6-24c7e541d592`, voiceover
`8168d500-1de5-4dbe-b1d4-f26b389ef5d6`, 14 credits; retired with that pilot). B "The Tap", Lily in her normal
voice: job `job_d519eb4b-caad-48d0-98ef-92a3136cd964`, voiceover `934da595-94f7-473a-a4e8-f630b54279f4`,
14 credits; t1 fitted at 1.06x, t3 at 1.10x, the rest unstretched. Episode 2, "Day Six": one dialogue
(Alice, Brian, Lily; job `job_f07d4353-496c-4127-ba72-3d8d5dd291d5`, voiceover
`05b70f63-4a89-402c-8904-9b83ba4b2c22`, 2 credits), cut at its turn times into `e2-*.wav`; the Trial's
first line at 1.05x. Episode 3, "One Show": one dialogue (Lily, Daniel, Brian, George; job
`job_982aee62-d41a-4d47-87db-7abe80cfcb0f`, voiceover `3a7860c1-3656-468a-bbc9-d04e10aff822`, 3
credits), cut into `e3-*.wav`, `n8-reminds.wav` and `n9-your-call.wav`. vidIQ's reported turn
times clipped the first 70 ms of the Gym's and the narrator's first word, so each turn was cut at
the quietest 10 ms frame within 0.35 s before its reported start instead. The Wallet's opening line
at 1.10x. Episode 4, "Resolution": one dialogue (Lily, Brian, Daniel, George; job
`job_fb1382fc-2593-41b8-8ceb-6d73b0313248`, voiceover `cea1ffb0-3b39-4217-80ef-de88df3b6889`, 3
credits), cut the same way into `e4-*.wav` and `n10-resolution-call.wav`; it reuses `n8-reminds.wav`
and `n7-know-before.wav`. The Wallet's opening line at 1.08x. The narrator's take has a 0.26 s gap
after its first word, read as "Then", by the waveform and not by ear. Episode 5, "The Annual": one
dialogue (Lily, Bill as the Annual, Brian, George; job `job_31aeb5b2-7dc8-47e7-8be1-e4c5b0eba4c3`,
voiceover `66462bd3-ee55-47ce-9e22-5b3d3776ce6a`, 4 credits), cut the same way into `e5-*.wav`,
`n11-yearly-charge.wav` and `n12-someone-remembers.wav`; it reuses `n7-know-before.wav`. The Wallet's
opening line with its pauses held to 0.18 s, then 1.15x. THE ANNUAL IS BILL, `pqHfZKP75CvOlQylNhV4`,
"wise, mature", American like the Gym: the list's British men are George (the narrator) and Daniel
(the Streamer), so a third British man would repeat one of them. Episode 6, "Profile Two": one dialogue (Lily, Daniel,
Brian, George; job `job_0d70f6e0-e8d8-4fa8-bc87-2e4ffc826d20`, voiceover
`d1931b86-4cea-450f-b864-bbcd8ca58dc6`, 3 credits), cut the same way into `e6-*.wav` and
`n13-ex-call.wav`; it reuses `n8-reminds.wav` and `n7-know-before.wav`. The Wallet's opening line with
its pauses held to 0.18 s, nothing stretched. Total: 59 vidIQ credits.

| File | Words | Stretch |
|---|---|---|
| a-trial-only-here.wav | [cheerfully] I'm only here for seven days. | none |
| a-wallet-hmm.wav | [suspicious] Hmm. | none |
| a-trial-tada.wav | [proudly] Ta-da! | none |
| a-trial-stay.wav | [sweetly] I've decided to stay. | none |
| a-gym-first-time.wav | [tired] First time? | none |
| a-streamer-we-all-said.wav | [dryly] We all said seven days. | 1.02x |
| a-wallet-of-course.wav | [sighs] Of course you did. | 1.15x |
| n1-free-trial.wav | Free trial. Zero euros today. | 1.14x |
| n2-what-happens.wav | So what happens on day seven? | none |
| n3-one-charge.wav | [relieved] One charge. Not so bad. | 1.20x |
| n4-didnt-stop.wav | [deadpan] It didn't stop. | none |
| n5-total.wav | Two hundred and thirty-nine euros, eighty-eight. | 1.05x |
| n6-decide.wav | Decide before the trial ends. (spare: no pilot speaks it since B and C were split) | 1.14x |
| n7-know-before.wav | Know before you pay. | 1.06x |
| e3-wallet-stakes.wav | [deadpan] One hundred and fifty-five euros eighty-eight a year. For one show. | 1.10x |
| e3-wallet-renew.wav | [dryly] Do we renew it? | none |
| e3-streamer-every-night.wav | [smugly] They watch me every single night. | none |
| e3-gym-march.wav | [tired] Not since the finale in March. | none |
| e3-wallet-friday.wav | [sighs] And it renews on Friday. | none |
| n8-reminds.wav | Trimio reminds you before it renews. | none |
| n9-your-call.wav | Then one show is your call. | none |
| e4-wallet-stakes.wav | [deadpan] Three hundred and fifty-nine euros eighty-eight a year. For a resolution. | 1.08x |
| e4-wallet-come.wav | [dryly] Will they come this year? | none |
| e4-gym-twice.wav | [excited] Twice this week already! | none |
| e4-wallet-january.wav | [deadpan] It's the second of January. | none |
| e4-streamer-december.wav | [smugly] And the contract runs to December. | none |
| n10-resolution-call.wav | Then the resolution is your call. | none |
| e5-wallet-stakes.wav | [deadpan] Eighty-nine euros ninety-nine, at once. From someone nobody remembers. | 1.15x |
| e5-wallet-who.wav | [politely] Sorry, who are you? | none |
| e5-annual-january.wav | [warmly] You signed up last January. | none |
| e5-gym-same-week.wav | [sheepishly] Same week as me. | none |
| e5-annual-tomorrow.wav | [cheerfully] I renew tomorrow. All of it. | none |
| n11-yearly-charge.wav | Trimio reminds you before the yearly charge. | none |
| n12-someone-remembers.wav | So someone remembers. The rest is your call. | none |
| e6-wallet-stakes.wav | [deadpan] One hundred and fifty-five euros eighty-eight a year. For your ex. | none |
| e6-wallet-profile-two.wav | [suspicious] Who's watching on profile two? | none |
| e6-streamer-loyal.wav | [smugly] A very loyal viewer. Every night. | none |
| e6-gym-march.wav | [tired] They moved out in March. | none |
| e6-streamer-season-three.wav | [proudly] They just started season three. | none |
| e6-wallet-who-tells.wav | [sighs] So, who tells them? | none |
| n13-ex-call.wav | Then the ex is your call. | none |
| b1-only-seven.wav | [whispers] It was only seven days. | none |
| b2-where-start.wav | [whispers] So where did it start? | none |
| b3-just-free.wav | [softly] Just a free trial. | none |
| b4-still-going.wav | [whispers] It's still going. | none |
| b5-unless-date.wav | [whispers] Unless you know the date. | none |

C's narrator says the total, as it prints. It could not while B and C had to share their words:
George's natural pace cannot fit "Two hundred and thirty-nine euros, eighty-eight" into B's payoff.
Once the owner had B and C split (they were almost the same), C took the total and gave up speaking
"Decide before the trial ends.", which stays on screen: the two lines together would have needed
1.4x. B no longer names the total at all; its words are its own (since "The Tap", spoken plainly).

`voice_clean.py` cuts each take to its words (lead in, tail, a closing click, the noise bed between
words, pauses over a cap), then ffmpeg's `atempo` (time stretch, pitch kept) fits a line to its
slot, never past 1.2x. `sound.py` levels every voice to the same speech loudness, puts the
characters in the room and the narrator close and dry, and ducks the music to 30% and the foley to
55% under every voice. Measured on the final mixes, the weakest line in each pilot sits this far
above everything under it: A 10.9 dB, B 11.1 dB ("The Tap"), C 10.1 dB (earlier, as rebuilt; a whisper is
breathier than speech, so B's beds were pulled down until every line cleared 10 dB).

## The first pass, replaced the same day

Seed Audio 1.0 on Higgsfield, preset voices, 27 takes, about 5 credits. Higgsfield's list gives a
voice a name and a gender, no accent, and its previews are refused by the sandbox, so the cast was
chosen by measured pitch and pace. The owner heard it ("why the Hindi voice in English?") and asked for
a British voice for B and C and better audio in A. LESSON: cast from a list that states
the accent, or from the owner's ear; pitch and pace say nothing about accent.
