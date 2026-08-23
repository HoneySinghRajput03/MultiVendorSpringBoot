import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Pagination from "react-bootstrap/Pagination";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";

import {
  getUsers,
  deleteUser,
  searchUsers,
} from "../../services/UserService";

function UserList() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);

      let response;

      if (keyword.trim() === "") {
        response = await getUsers(page, size);
      } else {
        response = await searchUsers(keyword, page, size);
      }

      setUsers(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, keyword]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      await deleteUser(id);
      loadUsers();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="container-fluid">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <div>

          <h2 className="fw-bold">Users</h2>

          <InputGroup className="mt-3" style={{ width: "350px" }}>
            <Form.Control
              placeholder="Search by Name or Email..."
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
          onClick={() => navigate("/users/add")}
        >
          + Add User
        </Button>

      </div>

      <div className="card shadow">

        <div className="card-body">

          {loading ? (
            <div className="text-center p-5">
              <h5>Loading...</h5>
            </div>
          ) : (
            <>
              <Table bordered hover responsive>

                <thead className="table-dark">

                  <tr>
                    <th>ID</th>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th width="170">Action</th>
                  </tr>

                </thead>

                <tbody>

                  {users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.id}>

                        <td>{user.id}</td>
                        <td>{user.firstName}</td>
                        <td>{user.lastName}</td>
                        <td>{user.email}</td>
                        <td>{user.phone}</td>

                        <td>

                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() =>
                              navigate(`/users/edit/${user.id}`)
                            }
                          >
                            Edit
                          </Button>

                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(user.id)}
                          >
                            Delete
                          </Button>

                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No Users Found
                      </td>
                    </tr>
                  )}

                </tbody>

              </Table>

              <div className="d-flex justify-content-center">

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

              </div>

            </>
          )}

        </div>

      </div>

    </div>
  );
}

export default UserList;