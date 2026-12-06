import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { Trade, TradeInput } from '../types/trade';

const WRITE_LIMIT_CODE = 'PGRST116';
const WRITE_LIMIT_MESSAGE = 'Đã vượt giới hạn ghi dữ liệu. Vui lòng thử lại sau ít phút.';

export async function fetchTrades(): Promise<Trade[]> {
  log.d('[tradeService] fetchTrades');
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .order('traded_at', { ascending: false });
  if (error) throw error;
  return data as Trade[];
}

export async function createTrade(input: TradeInput): Promise<Trade> {
  log.d(`[tradeService] createTrade asset=${input.asset}`);
  const { data, error } = await supabase.from('trades').insert(input).select().single();
  if (error?.code === WRITE_LIMIT_CODE) throw new Error(WRITE_LIMIT_MESSAGE);
  if (error) throw error;
  return data as Trade;
}

export async function createTrades(inputs: TradeInput[]): Promise<number> {
  log.d(`[tradeService] createTrades count=${inputs.length}`);
  const { error, count } = await supabase.from('trades').insert(inputs, { count: 'exact' });
  if (error) throw error;
  return count ?? inputs.length;
}

export async function upsertImportedTrades(inputs: TradeInput[]): Promise<void> {
  log.d(`[tradeService] upsertImportedTrades count=${inputs.length}`);
  const { error } = await supabase
    .from('trades')
    .upsert(inputs, { onConflict: 'user_id,account_id,external_ticket', ignoreDuplicates: true });
  if (error) throw error;
}

export async function updateTrade(id: string, input: TradeInput): Promise<Trade> {
  log.d(`[tradeService] updateTrade id=${id}`);
  const { data, error } = await supabase.from('trades').update(input).eq('id', id).select().single();
  if (error) throw error;
  return data as Trade;
}

export async function deleteTrades(ids: string[]): Promise<void> {
  log.i(`[tradeService] deleteTrades count=${ids.length}`);
  const { error } = await supabase.from('trades').delete().in('id', ids);
  if (error) throw error;
}

export async function deleteTrade(id: string): Promise<void> {
  log.d(`[tradeService] deleteTrade id=${id}`);
  const { error } = await supabase.from('trades').delete().eq('id', id);
  if (error) throw error;
}
