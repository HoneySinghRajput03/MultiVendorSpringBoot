package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

import com.ecommerce.multivendor.dto.UserDTO;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.repository.UserRepository;

@Service
public class UserService {

	@Autowired
	private UserRepository repo;

	public UserDTO addUser(UserDTO dto) {

		if (dto.getEmail() != null && repo.findByEmail(dto.getEmail()).isPresent()) {
			throw new IllegalArgumentException("Email is already registered.");
		}

		if (dto.getFirstName() != null && repo.findByFirstName(dto.getFirstName()).isPresent()) {
			throw new IllegalArgumentException("This name is already in use.");
		}

		User user = new User();

		user.setFirstName(dto.getFirstName());
		user.setLastName(dto.getLastName());
		user.setEmail(dto.getEmail());
		user.setPassword(dto.getPassword());
		user.setPhone(dto.getPhone());

		User savedUser = repo.save(user);

		UserDTO response = new UserDTO();

		response.setId(savedUser.getId());
		response.setFirstName(savedUser.getFirstName());
		response.setLastName(savedUser.getLastName());
		response.setEmail(savedUser.getEmail());
		response.setPassword(savedUser.getPassword());
		response.setPhone(savedUser.getPhone());

		return response;
	}

	public Page<UserDTO> getAllUsers(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<User> users = repo.findAll(pageable);

		return users.map(user -> {

			UserDTO dto = new UserDTO();

			dto.setId(user.getId());
			dto.setFirstName(user.getFirstName());
			dto.setLastName(user.getLastName());
			dto.setEmail(user.getEmail());
			dto.setPassword(user.getPassword());
			dto.setPhone(user.getPhone());

			return dto;
		});
	}

	@Cacheable(value = "users", key = "#id")
	public UserDTO getOneUser(Long id) {

		User user = repo.findById(id).orElseThrow(() -> new RuntimeException("User not found : " + id));

		UserDTO dto = new UserDTO();

		dto.setId(user.getId());
		dto.setFirstName(user.getFirstName());
		dto.setLastName(user.getLastName());
		dto.setEmail(user.getEmail());
		dto.setPassword(user.getPassword());
		dto.setPhone(user.getPhone());

		return dto;
	}

	@CachePut(value = "users", key = "#id")
	public UserDTO updateUser(Long id, UserDTO dto) {

		User user = repo.findById(id).orElseThrow(() -> new RuntimeException("User not found : " + id));

		// Check if another user already has the same email
		if (dto.getEmail() != null) {
			repo.findByEmail(dto.getEmail()).ifPresent(existingUser -> {
				if (!existingUser.getId().equals(id)) {
					throw new IllegalArgumentException("Email is already registered.");
				}
			});
		}

		// Check if another user already has the same firstName
		if (dto.getFirstName() != null) {
			repo.findByFirstName(dto.getFirstName()).ifPresent(existingUser -> {
				if (!existingUser.getId().equals(id)) {
					throw new IllegalArgumentException("This name is already in use.");
				}
			});
		}

		user.setFirstName(dto.getFirstName());
		user.setLastName(dto.getLastName());
		user.setEmail(dto.getEmail());
		if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
			user.setPassword(dto.getPassword());
		}
		user.setPhone(dto.getPhone());

		User updatedUser = repo.save(user);

		UserDTO response = new UserDTO();

		response.setId(updatedUser.getId());
		response.setFirstName(updatedUser.getFirstName());
		response.setLastName(updatedUser.getLastName());
		response.setEmail(updatedUser.getEmail());
		response.setPassword(updatedUser.getPassword());
		response.setPhone(updatedUser.getPhone());

		return response;
	}
	
	public Page<UserDTO> searchUsers(String keyword, int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<User> users = repo
				.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
						keyword,
						keyword,
						keyword,
						pageable);

		return users.map(user -> {

			UserDTO dto = new UserDTO();

			dto.setId(user.getId());
			dto.setFirstName(user.getFirstName());
			dto.setLastName(user.getLastName());
			dto.setEmail(user.getEmail());
			dto.setPassword(user.getPassword());
			dto.setPhone(user.getPhone());

			return dto;
		});
	}

	@CacheEvict(value = "users", key = "#id")
	public void deleteUser(Long id) {

		User user = repo.findById(id).orElseThrow(() -> new RuntimeException("User not found : " + id));

		repo.delete(user);
	}
}