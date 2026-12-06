import { discordAvatarUrl } from './avatar';
import { allQuotes, type MarketEnv } from './market';
import { isSymbol, type Portfolio, type Position, type SymbolCode } from '../shared/stocks';

type PlayerRow = {
  display_name: string; cash_cents: number; starting_cash_cents: number;
  avatar_hash: string | null; avatar_discriminator: string | null; margin_debt_cents?: number;
};
type HoldingRow = { symbol: SymbolCode; shares: number; cost_basis_cents: number; short?: number };

export async function loadPortfolio(userId: string, env: MarketEnv):
  Promise<{ portfolio: Portfolio; avatarUrl: string } | null> {
  if (!/^\d{15,22}$/.test(userId)) return null;
  const player = await env.DB.prepare(`SELECT display_name,cash_cents,starting_cash_cents,
    avatar_hash,avatar_discriminator,margin_debt_cents FROM players WHERE user_id=?`)
    .bind(userId).first<PlayerRow>();
  if (!player) return null;

  const { results } = await env.DB.prepare(`SELECT symbol,shares,cost_basis_cents,0 AS short
    FROM holdings WHERE user_id=? UNION ALL SELECT symbol,shares,cost_basis_cents,1 AS short FROM short_positions WHERE user_id=? ORDER BY symbol`).bind(userId,userId).all<HoldingRow>();
  if (!results.every(row => isSymbol(row.symbol))) throw new Error('Unsupported holding symbol');
  // Batch quote reads and refreshes for diversified portfolios instead of one D1 request per holding.
  const selected = new Set(results.map(row => row.symbol));
  const quotes = new Map((await allQuotes(env, Math.floor(Date.now() / 1000), selected)).map(quote => [quote.symbol, quote]));
  if (quotes.size !== selected.size) throw new Error('Verified holding quote unavailable');
  const positions: Position[] = results.map(holding => {
    const quote = quotes.get(holding.symbol)!;
    const marketValueCents = holding.shares * quote.priceCents;
    return {
      symbol: holding.symbol, shares: holding.shares,
      costBasisCents: holding.cost_basis_cents, marketValueCents,
      short: !!holding.short, capitalCents: holding.short ? 2*holding.cost_basis_cents-marketValueCents : marketValueCents,
      profitCents: holding.short ? holding.cost_basis_cents-marketValueCents : marketValueCents-holding.cost_basis_cents, quote,
    };
  });
  const investedCents = positions.reduce((total, position) => total + (position.capitalCents ?? position.marketValueCents), 0);
  const marginDebtCents = player.margin_debt_cents ?? 0;
  const equityCents = player.cash_cents + investedCents - marginDebtCents;
  const portfolio: Portfolio = {
    userId, displayName: player.display_name,
    cashCents: player.cash_cents, startingCashCents: player.starting_cash_cents,
    equityCents, investedCents, marginDebtCents, profitCents: equityCents - player.starting_cash_cents, positions,
  };
  return { portfolio, avatarUrl: discordAvatarUrl(userId, player.avatar_hash, player.avatar_discriminator) };
}
