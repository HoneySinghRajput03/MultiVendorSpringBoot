import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Card from "react-bootstrap/Card";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

import {
  addUser,
  updateUser,
  getUserById,
} from "../../services/UserService";

function UserForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
  });

  useEffect(() => {
    if (id) {
      loadUser();
    }
  }, [id]);

  const loadUser = async () => {
    try {
      const response = await getUserById(id);

      setUser({
        firstName: response.data.firstName || "",
        lastName: response.data.lastName || "",
        email: response.data.email || "",
        password: response.data.password || "",
        phone: response.data.phone || "",
      });
    } catch (error) {
      console.log(error);
      alert("Unable to load user");
    }
  };

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (id) {
        await updateUser(id, user);
        alert("User Updated Successfully");
      } else {
        await addUser(user);
        alert("User Added Successfully");
      }

      navigate("/users");
    } catch (error) {
      console.log(error);
      alert("Operation Failed");
    }
  };

  return (
    <div className="container-fluid">

      <Card className="shadow border-0 rounded-4">

        <Card.Body>

          <h3 className="mb-4">
            {id ? "Edit User" : "Add User"}
          </h3>

          <Form onSubmit={handleSubmit}>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={user.firstName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={user.lastName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={user.email}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={user.password}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

              </Col>

            </Row>

            <Form.Group className="mb-4">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="text"
                name="phone"
                value={user.phone}
                onChange={handleChange}
              />
            </Form.Group>

            <Button
              variant="success"
              type="submit"
              className="me-2"
            >
              {id ? "Update User" : "Save User"}
            </Button>

            <Button
              variant="secondary"
              onClick={() => navigate("/users")}
            >
              Cancel
            </Button>

          </Form>

        </Card.Body>

      </Card>

    </div>
  );
}

export default UserForm;