import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";

import {
  addCategory,
  updateCategory,
  getCategoryById,
} from "../../services/CategoryService";

function CategoryForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [category, setCategory] = useState({
    categoryName: "",
    description: "",
  });

  const handleChange = (e) => {
    setCategory({
      ...category,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    if (id) {
      loadCategory();
    }
  }, []);

  const loadCategory = async () => {
    try {
      const response = await getCategoryById(id);
      setCategory(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (id) {
        await updateCategory(id, category);
      } else {
        await addCategory(category);
      }

      navigate("/categories");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="container mt-4">

      <Card className="shadow">

        <Card.Body>

          <h2 className="mb-4">
            {id ? "Edit Category" : "Add Category"}
          </h2>

          <Form onSubmit={handleSubmit}>

            <Form.Group className="mb-3">

              <Form.Label>Category Name</Form.Label>

              <Form.Control
                type="text"
                name="categoryName"
                value={category.categoryName}
                onChange={handleChange}
                required
              />

            </Form.Group>

            <Form.Group className="mb-3">

              <Form.Label>Description</Form.Label>

              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={category.description}
                onChange={handleChange}
                required
              />

            </Form.Group>

            <Button type="submit" variant="success">
              {id ? "Update Category" : "Save Category"}
            </Button>

            <Button
              variant="secondary"
              className="ms-2"
              onClick={() => navigate("/categories")}
            >
              Cancel
            </Button>

          </Form>

        </Card.Body>

      </Card>

    </div>
  );
}

export default CategoryForm;