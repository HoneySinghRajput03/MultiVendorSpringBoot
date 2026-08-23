import Table from "react-bootstrap/Table";

function RecentProducts() {
  const products = [
    {
      id: 1,
      name: "Laptop",
      category: "Electronics",
      price: "₹55,000",
      stock: 12,
    },
    {
      id: 2,
      name: "Headphone",
      category: "Electronics",
      price: "₹2,500",
      stock: 30,
    },
    {
      id: 3,
      name: "Keyboard",
      category: "Accessories",
      price: "₹1,200",
      stock: 18,
    },
    {
      id: 4,
      name: "Mouse",
      category: "Accessories",
      price: "₹800",
      stock: 25,
    },
  ];

  return (
    <div className="card border-0 shadow-sm rounded-4 p-3 h-100">

      <h5 className="mb-3">Latest Products</h5>

      <Table hover responsive>

        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
          </tr>
        </thead>

        <tbody>

          {products.map((product) => (

            <tr key={product.id}>

              <td>{product.id}</td>

              <td>{product.name}</td>

              <td>{product.category}</td>

              <td>{product.price}</td>

              <td>{product.stock}</td>

            </tr>

          ))}

        </tbody>

      </Table>

    </div>
  );
}

export default RecentProducts;