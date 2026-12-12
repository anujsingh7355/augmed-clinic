import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { requireAdminSession } from "@/lib/auth";
import { getTodayDateString } from "@/lib/clinic-utils";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  const from = req.nextUrl.searchParams.get("from")?.trim();
  const to = req.nextUrl.searchParams.get("to")?.trim();
  const today = getTodayDateString();

  const dateFilter =
    from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}),
            ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
          },
        }
      : {};

  const apptDateFilter =
    from || to
      ? {
          appointmentDate: {
            ...(from ? { gte: from } : {}),
            ...(to ? { lte: to } : {}),
          },
        }
      : {};

  const [
    totalAppointments,
    pendingAppointments,
    todayAppointments,
    totalOrders,
    pendingOrders,
    completedOrders,
    totalProducts,
    allActiveProducts,
    paidOrders,
    recentActivity,
    appointmentsForChart,
    ordersForChart,
  ] = await Promise.all([
    prisma.appointment.count({ where: apptDateFilter }),
    prisma.appointment.count({
      where: { ...apptDateFilter, status: "PENDING" },
    }),
    prisma.appointment.count({
      where: { appointmentDate: today, status: { not: "CANCELLED" } },
    }),
    prisma.order.count({ where: dateFilter }),
    prisma.order.count({
      where: {
        ...dateFilter,
        orderStatus: { in: ["PENDING", "PHARMACIST_REVIEW"] },
      },
    }),
    prisma.order.count({
      where: { ...dateFilter, orderStatus: "COMPLETED" },
    }),
    prisma.product.count({ where: { isArchived: false } }),
    prisma.product.findMany({
      where: { isArchived: false },
      select: { id: true, name: true, stockQuantity: true, reorderThreshold: true, inStock: true },
    }),
    prisma.order.findMany({
      where: { ...dateFilter, paymentStatus: "PAID" },
      select: { totalAmount: true },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.appointment.findMany({
      where: apptDateFilter,
      select: { appointmentDate: true, status: true },
      orderBy: { appointmentDate: "asc" },
    }),
    prisma.order.findMany({
      where: dateFilter,
      select: { createdAt: true, totalAmount: true, paymentStatus: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const lowStockProducts = allActiveProducts.filter(
    (p) => p.stockQuantity <= p.reorderThreshold || !p.inStock
  );

  const verifiedRevenue = paidOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0),
    0
  );

  // Aggregate appointments by date (live DB data)
  const apptByDateMap = new Map<string, { date: string; total: number; pending: number; confirmed: number }>();
  for (const a of appointmentsForChart) {
    const entry = apptByDateMap.get(a.appointmentDate) ?? {
      date: a.appointmentDate,
      total: 0,
      pending: 0,
      confirmed: 0,
    };
    entry.total += 1;
    if (a.status === "PENDING") entry.pending += 1;
    if (a.status === "CONFIRMED" || a.status === "COMPLETED") entry.confirmed += 1;
    apptByDateMap.set(a.appointmentDate, entry);
  }

  // Aggregate orders & verified revenue by date (live DB data)
  const ordersByDateMap = new Map<string, { date: string; orders: number; revenue: number }>();
  for (const o of ordersForChart) {
    const d = o.createdAt.toISOString().slice(0, 10);
    const entry = ordersByDateMap.get(d) ?? { date: d, orders: 0, revenue: 0 };
    entry.orders += 1;
    if (o.paymentStatus === "PAID") {
      entry.revenue = Math.round((entry.revenue + o.totalAmount) * 100) / 100;
    }
    ordersByDateMap.set(d, entry);
  }

  return NextResponse.json({
    stats: {
      totalAppointments,
      pendingAppointments,
      todayAppointments,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      verifiedRevenue: Math.round(verifiedRevenue * 100) / 100,
    },
    lowStockProducts,
    charts: {
      appointmentsByDate: Array.from(apptByDateMap.values()).slice(-14),
      ordersByDate: Array.from(ordersByDateMap.values()).slice(-14),
    },
    recentActivity,
  });
}
