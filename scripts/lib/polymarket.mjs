// Polymarket: kèo dài hạn theo tag + kèo theo từng lần ra tin (search), và ghép kèo vào sự kiện lịch kinh tế.
const GAMMA_URL = 'https://gamma-api.polymarket.com';
const TAG_LIMIT = 12;
const SEARCH_LIMIT = 10;
const DAY_MS = 86_400_000;
const RELEASE_LOOKBACK_MS = 1 * DAY_MS;
const RELEASE_LOOKAHEAD_MS = 16 * DAY_MS;
const LINK_WINDOW_MS = 3 * DAY_MS;
const MAX_LINKED_OUTCOMES = 12;

export const POLYMARKET_TAGS = ['economy', 'fed-rates', 'crypto'];
export const RELEASE_QUERIES = [
  'Inflation US', 'Core CPI', 'Fed Decision', 'jobs added', 'Unemployment Rate', 'PCE', 'US GDP',
  'ECB Interest Rates', 'Bank of England decision', 'Bank of Japan Decision', 'Bank of Canada', 'RBA', 'Inflation China',
];

const OTHER_COUNTRIES = /japan|china|korea|canada|brazil|south africa|uk |germany|euro|australia/i;

// Ghép sự kiện ForexFactory (tiền tệ + tên) với tiêu đề kèo Polymarket.
export const LINK_RULES = [
  { currency: 'USD', event: /^core cpi m\/m/i, market: /core cpi mom/i, exclude: OTHER_COUNTRIES },
  { currency: 'USD', event: /^core cpi y\/y/i, market: /core cpi yoy/i, exclude: OTHER_COUNTRIES },
  { currency: 'USD', event: /^cpi m\/m/i, market: /inflation us - monthly/i },
  { currency: 'USD', event: /^cpi y\/y/i, market: /inflation us - annual/i },
  { currency: 'USD', event: /federal funds rate|fomc statement/i, market: /^fed decision in/i },
  { currency: 'USD', event: /non-farm employment change/i, market: /jobs added|non-?farm|payrolls/i },
  { currency: 'USD', event: /^unemployment rate/i, market: /unemployment rate/i, exclude: OTHER_COUNTRIES },
  { currency: 'USD', event: /core pce price index/i, market: /pce/i },
  { currency: 'USD', event: /gdp q\/q/i, market: /us gdp|gdp growth.*(us|united states)/i, exclude: OTHER_COUNTRIES },
  { currency: 'EUR', event: /main refinancing rate|monetary policy statement/i, market: /^ecb interest rates/i },
  { currency: 'GBP', event: /official bank rate/i, market: /bank of england decision/i },
  { currency: 'JPY', event: /boj policy rate/i, market: /bank of japan decision/i },
  { currency: 'CAD', event: /overnight rate/i, market: /bank of canada/i },
  { currency: 'AUD', event: /cash rate/i, market: /rba|reserve bank of australia/i },
  { currency: 'CNY', event: /^cpi y\/y/i, market: /inflation china - annual/i },
];

const parseJsonArray = (text) => {
  try {
    return JSON.parse(text ?? '[]');
  } catch {
    return [];
  }
};

export function polymarketOutcomes(event) {
  const openMarkets = (event.markets ?? []).filter((market) => !market.closed);
  if (openMarkets.length === 1) {
    const [market] = openMarkets;
    const labels = parseJsonArray(market.outcomes);
    const prices = parseJsonArray(market.outcomePrices);
    return labels.map((label, index) => ({ label, probability: Number(prices[index] ?? 0) }));
  }
  return openMarkets.map((market) => ({
    label: market.groupItemTitle || market.question,
    probability: Number(parseJsonArray(market.outcomePrices)[0] ?? 0),
  }));
}

function toNewsItem(event, category) {
  const outcomes = polymarketOutcomes(event);
  return {
    source: 'Polymarket',
    external_id: String(event.id),
    kind: 'market',
    title: event.title,
    url: `https://polymarket.com/event/${event.slug}`,
    summary: category,
    published_at: event.endDate ?? null,
    auto_bias: null,
    data: {
      outcomes: category === 'release' ? outcomes : [...outcomes].sort((a, b) => b.probability - a.probability),
      volume: Math.round(Number(event.volume ?? 0)),
    },
  };
}

export async function fetchTagMarkets(fetchText) {
  const items = [];
  for (const tag of POLYMARKET_TAGS) {
    const url = `${GAMMA_URL}/events?closed=false&active=true&tag_slug=${tag}&order=volume&ascending=false&limit=${TAG_LIMIT}`;
    for (const event of JSON.parse(await fetchText(url))) items.push(toNewsItem(event, tag));
  }
  return items;
}

export function isWithinReleaseWindow(endDate, now) {
  const end = new Date(endDate ?? 0).getTime();
  return end >= now - RELEASE_LOOKBACK_MS && end <= now + RELEASE_LOOKAHEAD_MS;
}

export async function fetchReleaseMarkets(fetchText, now = Date.now()) {
  const byId = new Map();
  for (const query of RELEASE_QUERIES) {
    const url = `${GAMMA_URL}/public-search?q=${encodeURIComponent(query)}&limit_per_type=${SEARCH_LIMIT}&events_status=active`;
    const { events = [] } = JSON.parse(await fetchText(url));
    for (const event of events) {
      if (!event.closed && isWithinReleaseWindow(event.endDate, now)) byId.set(String(event.id), toNewsItem(event, 'release'));
    }
  }
  return [...byId.values()];
}

export function findMarketForEvent(event, markets) {
  const rule = LINK_RULES.find((candidate) => candidate.currency === event.currency && candidate.event.test(event.title));
  if (!rule) return null;
  const eventTime = new Date(event.published_at).getTime();
  return (
    markets
      .filter((market) => rule.market.test(market.title) && !(rule.exclude && rule.exclude.test(market.title)))
      .map((market) => ({ market, distance: Math.abs(new Date(market.published_at).getTime() - eventTime) }))
      .filter(({ distance }) => distance <= LINK_WINDOW_MS)
      .sort((a, b) => a.distance - b.distance)[0]?.market ?? null
  );
}

export function linkPolymarketToEvents(events, markets) {
  return events.map((event) => {
    const market = findMarketForEvent(event, markets);
    if (!market) return event;
    return {
      ...event,
      data: {
        ...event.data,
        polymarket: {
          title: market.title,
          url: market.url,
          volume: market.data.volume,
          outcomes: market.data.outcomes.slice(0, MAX_LINKED_OUTCOMES),
        },
      },
    };
  });
}
