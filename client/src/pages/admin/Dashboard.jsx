import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShoppingBag, IndianRupee, Clock, PackageCheck, Star,
  MessageSquare, Boxes, AlertTriangle, ArrowRight,
} from "lucide-react";
import { api, inr, dateIN } from "../../lib/api";
import { PageHead, Panel, Spinner, StatCard, StatusBadge, Empty } from "../../components/admin/ui";
import { useLang } from "../../context/LanguageContext";

export default function Dashboard() {
  const { t } = useLang();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.stats().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="rounded-2xl bg-danger/10 p-5 text-sm text-danger">{error}</p>;
  if (!data) return <Spinner />;

  const maxRev = Math.max(...data.series.map((s) => s.revenue), 1);

  return (
    <>
      <PageHead
        title={t("admin.dash.title")}
        subtitle={t("admin.dash.subtitle", { today: data.todayOrders, total: data.totalOrders })}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("admin.dash.todayOrders")} value={data.todayOrders} icon={ShoppingBag} accent delay={0} />
        <StatCard label={t("admin.dash.monthSales")} value={inr(data.monthRevenue)} sub={t("admin.dash.totalSales", { amount: inr(data.revenue) })} icon={IndianRupee} delay={0.05} />
        <StatCard label={t("admin.dash.pending")} value={data.pendingOrders} sub={t("admin.dash.pendingSub")} icon={Clock} delay={0.1} />
        <StatCard label={t("admin.dash.delivered")} value={data.deliveredOrders} icon={PackageCheck} delay={0.15} />
      </div>

      {/* Action needed */}
      {(data.pendingReviews > 0 || data.newEnquiries > 0 || data.lowStock?.length > 0) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {data.pendingReviews > 0 && (
            <Link to="/admin/reviews" className="flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold/8 p-4 transition-colors hover:bg-gold/12">
              <span className="flex items-center gap-2.5 text-sm">
                <Star size={17} className="text-gold-deep" />
                {t("admin.dash.reviewsToApprove", { n: data.pendingReviews })}
              </span>
              <ArrowRight size={15} className="text-gold-deep" />
            </Link>
          )}
          {data.newEnquiries > 0 && (
            <Link to="/admin/enquiries" className="flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold/8 p-4 transition-colors hover:bg-gold/12">
              <span className="flex items-center gap-2.5 text-sm">
                <MessageSquare size={17} className="text-gold-deep" />
                {t("admin.dash.newEnquiries", { n: data.newEnquiries })}
              </span>
              <ArrowRight size={15} className="text-gold-deep" />
            </Link>
          )}
          {data.lowStock?.length > 0 && (
            <Link to="/admin/product" className="flex items-center justify-between gap-3 rounded-2xl border border-danger/25 bg-danger/6 p-4 transition-colors hover:bg-danger/10">
              <span className="flex items-center gap-2.5 text-sm text-danger">
                <AlertTriangle size={17} />
                {t("admin.dash.lowStock", { n: data.lowStock.length })}
              </span>
              <ArrowRight size={15} className="text-danger" />
            </Link>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        {/* Chart */}
        <Panel title={t("admin.dash.last14")}>
          <div className="p-5">
            <div className="flex h-44 items-end gap-1.5">
              {data.series.map((s, i) => (
                <motion.div
                  key={s.date}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(3, (s.revenue / maxRev) * 100)}%` }}
                  transition={{ duration: 0.6, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex-1 rounded-t-md bg-gold/25 transition-colors hover:bg-gold"
                  title={`${s.date}: ${t("admin.dash.chartTip", { orders: s.orders, amount: inr(s.revenue) })}`}
                >
                  <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[11px] text-on-ink group-hover:block">
                    {t("admin.dash.chartTip", { orders: s.orders, amount: inr(s.revenue) })}
                  </span>
                </motion.div>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[11px] text-fg-muted/60">
              <span>{new Date(data.series[0].date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              <span>{t("admin.dash.today")}</span>
            </div>
          </div>
        </Panel>

        {/* Stock */}
        <Panel title={t("admin.dash.stock")}>
          <div className="p-5">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface text-gold-ui">
                <Boxes size={19} strokeWidth={1.7} />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold tabular-nums">{data.stock}</p>
                <p className="text-xs text-fg-muted">{t("admin.dash.piecesAvailable")}</p>
              </div>
            </div>
            <Link to="/admin/product" className="btn-outline !min-h-11 w-full text-sm">
              {t("admin.dash.updateStock")}
            </Link>
          </div>
        </Panel>
      </div>

      {/* Recent orders */}
      <Panel
        className="mt-6"
        title={t("admin.dash.recentOrders")}
        action={
          <Link to="/admin/orders" className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
            {t("admin.dash.viewAll")} <ArrowRight size={14} />
          </Link>
        }
      >
        {data.recentOrders.length === 0 ? (
          <Empty icon={ShoppingBag} title={t("admin.dash.noOrders")} text={t("admin.dash.noOrdersText")} />
        ) : (
          <div className="divide-y divide-fg/6">
            {data.recentOrders.map((o) => (
              <Link
                key={o._id}
                to={`/admin/orders?q=${o.orderNumber}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface/50"
              >
                <div className="min-w-0">
                  <p className="font-mono text-sm font-medium">{o.orderNumber}</p>
                  <p className="truncate text-sm text-fg-muted">
                    {o.customer.name} · {o.address.city} · {o.customer.phone}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold tabular-nums">{inr(o.total)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
