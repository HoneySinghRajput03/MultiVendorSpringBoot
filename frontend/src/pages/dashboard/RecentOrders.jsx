import Table from "react-bootstrap/Table";

function RecentOrders() {
  const orders = [
    {
      id: 101,
      customer: "Rahul",
      product: "Laptop",
      amount: "₹55,000",
      status: "Delivered",
    },
    {
      id: 102,
      customer: "Aman",
      product: "Keyboard",
      amount: "₹2,500",
      status: "Pending",
    },
    {
      id: 103,
      customer: "Priya",
      product: "Mouse",
      amount: "₹1,200",
      status: "Delivered",
    },
    {
      id: 104,
      customer: "Rohit",
      product: "Monitor",
      amount: "₹18,000",
      status: "Processing",
    },
  ];

  return (
    <div className="card shadow-sm border-0 rounded-4 p-3">

      <h5 className="mb-3">Recent Orders</h5>

      <Table hover responsive>

        <thead>

          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>

        </thead>

        <tbody>

          {orders.map((order) => (

            <tr key={order.id}>

              <td>{order.id}</td>

              <td>{order.customer}</td>

              <td>{order.product}</td>

              <td>{order.amount}</td>

              <td>
                <span className="badge bg-success">
                  {order.status}
                </span>
              </td>

            </tr>

          ))}

        </tbody>

      </Table>

    </div>
  );
}

export default RecentOrders;