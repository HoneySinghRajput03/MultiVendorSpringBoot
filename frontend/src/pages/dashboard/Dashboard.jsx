import {
  Users,
  Package,
  ShoppingCart,
  IndianRupee,
} from "lucide-react";

import Card from "../../components/ui/Card";

import DashboardChart from "./DashboardChart";
import DashboardPie from "./DashboardPie";
import RecentOrders from "./RecentOrders";
import RecentProducts from "./RecentProducts";

function Dashboard() {
  return (
    <div className="container-fluid">

      <h2 className="fw-bold mb-4">Dashboard</h2>

      <div className="row g-4">

        <div className="col-lg-3 col-md-6">
          <Card
            title="Users"
            value="120"
            icon={<Users size={28} />}
            color="#2563eb"
          />
        </div>

        <div className="col-lg-3 col-md-6">
          <Card
            title="Products"
            value="89"
            icon={<Package size={28} />}
            color="#16a34a"
          />
        </div>

        <div className="col-lg-3 col-md-6">
          <Card
            title="Orders"
            value="42"
            icon={<ShoppingCart size={28} />}
            color="#ea580c"
          />
        </div>

        <div className="col-lg-3 col-md-6">
          <Card
            title="Revenue"
            value="₹75,000"
            icon={<IndianRupee size={28} />}
            color="#7c3aed"
          />
        </div>

      </div>

      <div className="row mt-4">

        <div className="col-lg-8 mb-4">
          <DashboardChart />
        </div>

        <div className="col-lg-4 mb-4">
          <DashboardPie />
        </div>

      </div>

      <div className="row">

        <div className="col-lg-7 mb-4">
          <RecentOrders />
        </div>

        <div className="col-lg-5 mb-4">
          <RecentProducts />
        </div>

      </div>

    </div>
  );
}

export default Dashboard;