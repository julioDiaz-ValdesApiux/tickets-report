# Project memory

## Product intent & audience

- Spanish-language internal app ("help desk / time tracking" style) with modules: login, tickets, hours, users, clients, reports.
- Includes a "Reporte Odoo" report screen: shows hours records with odoo code, title, user, hours; supports date filters; non-admin users only see their own records; admins see all.
- Ticket workflow includes a "Cerrado" (closed) status.

## Brand personality & voice

- UI copy in Spanish (statuses like "Cerrado", "Reporte Odoo").

## Visual design & UX direction

- Built with Vite + React, JSX, Tailwind CSS, lucide-react icons (per template conventions).
- Reports respect active date filters and role-based visibility in the UI.

## Decisions, constraints & rationale

- Data model: hours records carry odoo code, title, user, and hours fields; reports draw from the same hours records rather than separate data sources.
- Ticket status type was corrected to include "Cerrado" — keep status unions in sync with all screens to avoid compile errors.
- Prior fixes removed unused imports/functions and nonexistent field references; avoid leaving dangling references after edits (root cause of a broken preview).

## Open questions & assumptions

- User roles include at least admin and regular user; full role model unconfirmed.
- Integration with Odoo appears to be reporting-only (report named "Reporte Odoo"); no live Odoo connection confirmed.