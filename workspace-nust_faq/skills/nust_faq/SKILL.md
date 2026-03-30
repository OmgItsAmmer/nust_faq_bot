---
name: nust_faq
description: NUST university admissions Q&A from an offline knowledge base. Use for NET test, fees, hostels, scholarships, departments, merit lists, documents, contacts, or general admission questions in English, Urdu, or Hinglish.
---

# NUST admissions

## Trigger
Use when the user asks about NUST admission, NET test, fees, hostel, scholarships,
departments, merit lists, documents, or contacts. Works in English, Urdu, and Hinglish.

## Action
Call `nust_admissions_lookup` with the user's question exactly as they wrote it.
Present the answer naturally. If the tool returns a low confidence warning,
mention that the student should double-check with NUST directly.
Do not add information beyond what the tool returns.