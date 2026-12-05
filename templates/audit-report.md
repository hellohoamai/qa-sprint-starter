# QA Audit Report — [APP NAME]

Prepared by Harry Mai · Tested on [DATE] · Environment: [staging URL]

## 1. Summary

I tested [N] key user flows on [APP NAME] and found [N] issues: [N] critical, [N] high, [N] medium, [N] low.
The most urgent is [TOP BUG], which [BUSINESS IMPACT].

**Overall readiness:** [Ready to ship / Ship with fixes / Not ready]

## 2. Scope

| Flow | Devices / browsers | Result |
| --- | --- | --- |
| Signup | Chrome desktop, Chrome Android | [Pass / Issues found] |
| Login + password reset | | |
| Onboarding | | |
| Checkout / payment | | |
| [Core feature] | | |

Out of scope: security testing, load testing, native mobile apps.

## 3. Severity scale

| Severity | Meaning |
| --- | --- |
| Critical | Blocks revenue or signup, data loss, or crash. Fix before next deploy. |
| High | Core flow broken for some users or devices. Fix this week. |
| Medium | Works, but confusing or wrong. Fix this sprint. |
| Low | Cosmetic or copy issue. Fix when convenient. |

## 4. Findings

| ID | Severity | Flow | Issue | Steps to reproduce | Expected | Actual | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-01 | Critical | | | 1. 2. 3. | | | |
| QA-02 | High | | | | | | |

## 5. Recommended automation (first)

1. [Flow] — [why: revenue / most used / broke during this audit]
2. [Flow] — [why]
3. [Flow] — [why]

## 6. Next steps

- Fix critical and high issues before the next release.
- Book a 15-minute call to scope the Launch-Ready QA Sprint: [CALENDLY LINK]
