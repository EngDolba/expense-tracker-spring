import { Landmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { useCopy } from "@/lib/i18n";
import { useFormatMoney } from "@/modules/finance/lib/format";
import { accountsCopy } from "@/modules/finance/pages/accounts/copy";
import type { Account } from "@/modules/finance/types";

/** An account's balance in its own currency, and in GEL when a rate is known. */
export function AccountCard({ account, gelRate }: { account: Account; gelRate: number | undefined }) {
  const t = useCopy(accountsCopy);
  const formatMoney = useFormatMoney();
  return (
    <Card variant="flat" asChild className="p-4 max-sm:p-4">
      <article>
        <div className="flex items-start gap-3">
          <IconTile tone="sky">
            <Landmark />
          </IconTile>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-extrabold">{account.name}</h3>
                {account.description ? <p className="truncate text-xs text-ink-soft">{account.description}</p> : null}
              </div>
              <Badge tone="sky">{account.currency}</Badge>
            </div>
            <strong className="mt-4 block font-mono text-xl font-bold tabular-nums">
              {formatMoney(account.balance, account.currency)}
            </strong>
            <p className="mt-0.5 font-mono text-xs text-ink-soft">
              {gelRate === undefined ? t.noGelRate : `≈ ${formatMoney(account.balance * gelRate)}`}
            </p>
          </div>
        </div>
      </article>
    </Card>
  );
}
