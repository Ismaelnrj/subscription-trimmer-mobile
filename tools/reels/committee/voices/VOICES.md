# Voices: provenance

Generated 2026-12-14 on Higgsfield with Seed Audio 1.0 (`seed_audio`, ByteDance), preset voices,
44.1 kHz WAV, 0.2 credits a line. 27 takes in all, about 5 credits, inside the owner's December
allowance. Because the voices are generated, every pilot posts with the AI label on.

CAST BY MEASUREMENT, NOT BY EAR. The session that made them cannot hear, and the voices' preview
host is blocked from the sandbox, so each role's own line was generated in three candidate voices
and measured: median pitch by YIN, pitch spread, and the length against the line's slot. The pick
for each role is the candidate that fits the slot and sits furthest from its neighbours in pitch.
The owner swaps any of them by ear: the candidates are on the review page.

| Role | Voice (preset id) | Measured | Candidates also made |
|---|---|---|---|
| The Trial | Daisy `032386ec-491b-5bdc-81ac-49e9a6a2c89d` | about 210 Hz, 1.9 s for line 1 | Pixie (223 Hz, too slow), Ginger (134 Hz, too slow) |
| The Gym | Barrett `d603a8cd-3fe1-55e0-9245-617a2589131e` | about 119 Hz, flat (weary) | Bram, Knox |
| The Streamer | Caspian `ef70cc83-3015-4bad-9359-0ea968c43ec0` | about 78 Hz, very deep | Julian, Sterling (both too slow) |
| The Wallet | Vera `0c51919f-0756-5f8d-8169-026a339d8fd7` | about 215 Hz: the most contrast after the Streamer | Arthur (118 Hz, next to the Gym), Alistair (very deep, next to the Streamer) |
| The narrator (B, C and the shared ending) | Emily `6b3e3642-f7b7-4cb8-9688-51e233c4b92f` | about 165 Hz | Marcus (110 Hz), Callum |

## Every file, its job and how it was fitted

`voice_clean.py` cut each take to its words: the lead in and the tail go (several takes end on a
click in their last frames), the noise bed between words is gated, a pause longer than the cap is
shortened to it, 8 ms fades at every edge. Then ffmpeg's `atempo` (time stretch, pitch kept) where
a line was longer than its slot, never past 1.25x.

| File | Words | Job | Pause cap | Stretch |
|---|---|---|---|---|
| a-trial-only-here.wav | I'm only here for seven days. | 81399b42-4ea9-45f5-bba2-c41ef2517e3e | 0.30 s | 1.06x |
| a-trial-tada.wav | Ta-da. (speech rate +40; the first take was sung, 1.5 s) | fbad2de8-d130-4f90-aae3-a0fbf85d8c9b | 0.15 s | none |
| a-trial-stay.wav | I've decided to stay. | c5562f91-2b20-44d0-b62b-60d07bcb18e6 | 0.25 s | none |
| a-gym-first-time.wav | First time? | f914b24d-7dd0-4804-952b-b5706ec28f93 | 0.25 s | none |
| a-streamer-we-all-said.wav | We all said seven days. | 50c898dd-3413-4d3d-8cd0-82b09e5a5f9b | 0.30 s | none |
| a-wallet-hmm.wav | Hmm. | 8cb8734a-216d-4d70-b9bb-2263106f7dfd | 0.10 s | none |
| a-wallet-of-course.wav | Of course you did. (speech rate -10) | 45e01e97-b182-488c-afae-567002667af7 | 0.12 s | 1.02x |
| n1-free-trial.wav | Free trial. Zero euros today. | 01c69e1b-a95d-43d9-88f4-fc21ee2286f8 | 0.30 s | 1.10x |
| n2-what-happens.wav | So what happens on day seven? | 62df8b70-c783-45e9-8dca-a74b695192ae | 0.25 s | none |
| n3-one-charge.wav | One charge. Not so bad. (speech rate +10) | 1782233f-b66b-4087-bfd5-91ac56c50e0e | 0.15 s | 1.19x |
| n4-didnt-stop.wav | It didn't stop. | 632d4a3d-d58f-47ae-9f51-8a1ae7f7531f | 0.20 s | none |
| n5-total.wav | Two hundred and thirty-nine euros, eighty-eight. (speech rate +15) | cf4c8200-8e72-4952-88f7-773911d8e79b | 0.15 s | 1.25x |
| n6-decide.wav | Decide before the trial ends. | 54555a88-d0d2-434c-a333-a4d5ff909241 | 0.20 s | 1.12x |
| n7-know-before.wav | Know before you pay. | 381ff462-42b7-45f4-9922-685e8c0b71c3 | 0.20 s | none |

The same `n7-know-before.wav` closes all three pilots, so the signature stays identical.

## Mix

`sound.py` puts the characters' voices in the room (the same reverb as the music) and the narrator
close and nearly dry. The music ducks to 30% under every voice and the foley to 55%. Measured on
the final mixes: every line sits at least 10 dB above the music and foley under it.
