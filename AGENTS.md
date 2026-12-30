<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Access rules

- Administrator status lives only in `public.user_roles` and is checked with `has_role` on the server; never from client state or profile fields. Why: prevents privilege escalation.
- Administrator reads go through `requireSupabaseAuth` and row-level policies, not the service-role client. Why: the database stays the single enforcement point.
