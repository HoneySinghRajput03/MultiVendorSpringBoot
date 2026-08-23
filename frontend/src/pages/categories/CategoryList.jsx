import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Pagination from "react-bootstrap/Pagination";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";

import {
  getCategories,
  deleteCategory,
  searchCategories,
} from "../../services/CategoryService";

function CategoryList() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");

  const loadCategories = async () => {
    try {
      setLoading(true);

      let response;

      if (keyword.trim() === "") {
        response = await getCategories(page, size);
      } else {
        response = await searchCategories(keyword, page, size);
      }

      setCategories(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [page, keyword]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      await deleteCategory(id);
      loadCategories();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="container-fluid">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <div>

          <h2 className="fw-bold">Categories</h2>

          <InputGroup className="mt-3" style={{ width: "350px" }}>
            <Form.Control
              placeholder="Search Category..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
          </InputGroup>

        </div>

        <Button
          variant="primary"
          onClick={() => navigate("/categories/add")}
        >
          + Add Category
        </Button>

      </div>

      <div className="card shadow">

        <div className="card-body">

          {loading ? (
            <h5>Loading...</h5>
          ) : (
            <>
              <Table bordered hover responsive>

                <thead className="table-dark">

                  <tr>

                    <th>ID</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {categories.length > 0 ? (
                    categories.map((category) => (

                      <tr key={category.id}>

                        <td>{category.id}</td>

                        <td>{category.categoryName}</td>

                        <td>{category.description}</td>

                        <td>

                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() =>
                              navigate(`/categories/edit/${category.id}`)
                            }
                          >
                            Edit
                          </Button>

                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(category.id)}
                          >
                            Delete
                          </Button>

                        </td>

                      </tr>

                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center">
                        No Categories Found
                      </td>
                    </tr>
                  )}

                </tbody>

              </Table>

              <Pagination>

                {[...Array(totalPages)].map((_, index) => (

                  <Pagination.Item
                    key={index}
                    active={page === index}
                    onClick={() => setPage(index)}
                  >
                    {index + 1}
                  </Pagination.Item>

                ))}

              </Pagination>

            </>
          )}

        </div>

      </div>

    </div>
  );
}

export default CategoryList;