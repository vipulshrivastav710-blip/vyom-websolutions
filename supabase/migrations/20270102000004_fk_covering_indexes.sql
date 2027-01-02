-- Covering indexes for foreign keys flagged by Supabase performance advisors.
CREATE INDEX IF NOT EXISTS bos_invoices_customer_idx ON public.bos_invoices(customer_id);
CREATE INDEX IF NOT EXISTS bos_sales_orders_customer_idx ON public.bos_sales_orders(customer_id);
CREATE INDEX IF NOT EXISTS github_sync_runs_triggered_by_idx ON public.github_sync_runs(triggered_by);
CREATE INDEX IF NOT EXISTS licenses_order_idx ON public.licenses(order_id);
CREATE INDEX IF NOT EXISTS subscriptions_product_idx ON public.subscriptions(product_id);
CREATE INDEX IF NOT EXISTS support_tickets_product_idx ON public.support_tickets(product_id);
CREATE INDEX IF NOT EXISTS ticket_messages_sender_idx ON public.ticket_messages(sender_id);
