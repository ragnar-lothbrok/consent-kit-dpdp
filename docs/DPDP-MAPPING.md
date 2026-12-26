# How features relate to the DPDP Act and Rules

This page was written by a developer, not a lawyer. It says which part of the law each feature is meant to **help with**. It does not say the feature is enough. Read the sources and take advice for your own site.

Sources last checked on 26 December 2026.

## Sources and current status

| Document | What it is |
| --- | --- |
| [Digital Personal Data Protection Act, 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) | Act No. 22 of 2023 |
| [G.S.R. 843(E)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf) | Start dates for sections of the Act |
| [Digital Personal Data Protection Rules, 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) | G.S.R. 846(E), including start dates for the rules |
| [Corrigenda, G.S.R. 892(E)](https://www.meity.gov.in/static/uploads/2025/12/3c7ebbae0e5456f493f486e6845df86b.pdf) | Small wording corrections to the Rules, December 2025 |
| [Removal of Difficulties Order, 2026, S.O. 5458(E)](https://www.meity.gov.in/static/uploads/2026/10/daf495a7b5798a3dfa72a944b51fc176.pdf) | Wording fixes to sections 9(1) and 10(2)(c)(ii), October 2026. It does not change any start date. |

The law starts in three stages, counted from publication in the Gazette:

| Stage | Sections of the Act | Rules | Date |
| --- | --- | --- | --- |
| On publication | 1(2), 2, 18 to 26, 35, 38 to 43, 44(1) and (3) | 1, 2, 17 to 21 | November 2025 |
| After one year | 6(9), 27(1)(d): Consent Managers | 4 | November 2026 |
| After eighteen months | 3 to 5, 6(1) to (8) and (10), 7 to 17, most of 27, 28 to 34, 36, 37, 44(2) | 3, 5 to 16, 22, 23 | **May 2027** |

So the notice and consent duties that this kit relates to **are not in force yet**. They are due to start in mid-May 2027. The Gazette issues are dated 13 November 2025, while the files were digitally signed on 14 November, and commentators give both 13 and 14 May 2027. The notifications do not print the calendar date.

We found no notification that changes these dates as of the date above. Check the [MeitY website](https://www.meity.gov.in/) before you rely on them.

## Features

| Law | What it asks for, in short | What the kit does | What is left to you |
| --- | --- | --- | --- |
| Act s. 5(1); Rule 3(b) | A notice with or before the request. It lists the personal data and the purposes, in plain language. | Each purpose shows its description and its list of personal data. In DPDP mode they are on the first screen. `check()` and the configurator point out empty fields. | Writing it truthfully, and describing the goods, services or uses it enables. |
| Rule 3(a) | A notice that can be understood on its own. | The notice is in the banner itself and does not send people to a policy to learn the basics. | Keeping it complete without relying on other pages. |
| Act s. 5(3), 6(3) | The option to read it in English or any Eighth Schedule language. | A language picker, English and Hindi text, and a format for more. | The other languages, a review of the Hindi, and translating your purposes. |
| Act s. 6(1) | Consent that is free, specific, informed, unconditional and unambiguous, by a clear affirmative action, and limited to necessary data. | Optional purposes are off. Each has its own tick box. Nothing marked runs before a choice. Closing the banner or scrolling is not taken as consent. Accept and Reject look the same. | Not refusing service for unrelated purposes, splitting purposes properly, and collecting only what is needed. |
| Act s. 6(3), 8(9); Rule 9 | Contact details of a Data Protection Officer or another person who answers questions. | `contact` is shown in the notice. | Also publishing it prominently on the site, and answering. |
| Act s. 6(4); Rule 3(c)(i) | Withdrawal at any time, about as easy as giving consent. | A permanent button, or your own link, opens the settings, where Withdraw all has the same place and size as Accept all. | Keeping that button or link on every page. |
| Act s. 6(6), 8(7) | Stop processing within a reasonable time after withdrawal, have processors stop too, and erase the data unless the law says to keep it. | Blocks scripts from then on, clears the cookies and storage you listed, offers a reload and sends a `withdraw` event. | Everything outside the browser: vendors, databases and backups. A script that already ran cannot be undone. |
| Act s. 6(10) | If questioned, you must prove that notice and consent were given. | Keeps a record of the choice, time, language and notice version, and exports it with the notice text. | Keeping your own copy on a server, with old notice versions. The browser copy can be edited or deleted by the visitor. |
| Act s. 5(1)(ii), 11 to 14; Rules 3(c)(ii), 14 | Tell people how to use their rights. | A link in the notice to your rights page. | The page and the process, including access, correction, erasure and nomination. |
| Act s. 5(1)(iii); Rule 3(c)(iii) | Tell people how to complain to the Data Protection Board. | A link in the notice to your complaints page. | The page, with the Board's current complaint channel. |

Asking again when a purpose changes supports section 6(1), because consent covers the purpose it was given for. The law does not set out a re-prompt rule or an expiry period. Both are design choices here.

## Things to look at closely

**"Strictly necessary" is not a listed exemption.** In the EU, cookie rules exempt storage that is strictly necessary for a service the user asked for. The DPDP Act has no matching line for cookies. Processing needs consent or one of the "certain legitimate uses" in section 7. If you mark a purpose `required`, decide which ground you rely on. The kit cannot decide that for you.

**The Act is about personal data, not cookies.** It covers digital personal data. Whether a given cookie or device identifier counts depends on whether a person can be identified by it or in relation to it (section 2(t)).

## Not covered

- Verifiable consent from a parent or lawful guardian, and the limits on tracking children and showing them targeted ads (Act s. 9; Rules 10 to 12)
- Consent Managers registered with the Board (Act s. 6(7) to (9); Rule 4)
- Notices to people who consented before the Act starts (Act s. 5(2))
- Grievance handling (Act s. 8(10), 13; Rule 14(3))
- Security safeguards and breach notices (Act s. 8(5), (6); Rules 6, 7)
- Retention, erasure periods and keeping logs (Act s. 8(7), (8); Rule 8)
- Extra duties of Significant Data Fiduciaries (Act s. 10; Rule 13)
- Transfers outside India (Act s. 16; Rule 15)
- Contracts with processors (Act s. 8(2))

## GDPR-style mode

This mode uses cookie wording, starts with a short first screen that has Accept, Reject and Choose, and points to a data protection authority. It follows the general idea of opt-in consent. It has not been checked against the guidance of any national authority, and does not support legitimate interest claims, the IAB TCF, or rules that differ by country.
