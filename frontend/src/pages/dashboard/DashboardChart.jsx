import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const data = [
  { month: "Jan", orders: 18 },
  { month: "Feb", orders: 25 },
  { month: "Mar", orders: 30 },
  { month: "Apr", orders: 22 },
  { month: "May", orders: 40 },
  { month: "Jun", orders: 35 },
];

function DashboardChart() {
  return (
    <div className="card border-0 shadow-sm rounded-4 p-3">
      <h5 className="mb-3">Monthly Orders</h5>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Bar dataKey="orders" fill="#2563eb" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default DashboardChart;