# Secure WhatsApp access — staging only

This branch is not a deployment. Do not merge until the release checklist is complete.

Both groups use a request-and-review process. The public website must never return a WhatsApp group invite. The server validates the application and queues it privately. A designated group administrator contacts the applicant at the submitted WhatsApp number, checks their application reference and local community connection, and manually invites the verified account. The sisters' group is reviewed by its designated administrators only.

Belgium (+32), Netherlands (+31), France (+33), Germany (+49), Luxembourg (+352) are standard review country codes. Other numbers or an unexpected network country require manual review, not automatic rejection. Phone prefixes and IP country are not proof of identity, residence or gender.

Never commit invite links, real applicant records, API credentials or database exports. Reset the old group links in WhatsApp at release, remove external copies, and keep administrator approval enabled.

Production remains disabled until a separate Cloudflare environment and private storage are configured, tested with synthetic data, and approved by the organization. No automatic deployment or merge is part of this branch.
