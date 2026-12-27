package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.UserDTO;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.entity.UserRole;
import com.ecommerce.multivendor.repository.UserRepository;

@Service
public class UserService {

	@Autowired
	private UserRepository repo;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Transactional
	public UserDTO addUser(UserDTO dto) {
		if (dto.getEmail() != null && repo.findByEmail(dto.getEmail()).isPresent()) {
			throw new IllegalArgumentException("Email is already registered.");
		}
		if (dto.getPassword() == null || dto.getPassword().isBlank()) {
			throw new IllegalArgumentException("Password is required.");
		}

		User user = new User();
		user.setFirstName(dto.getFirstName());
		user.setLastName(dto.getLastName());
		user.setEmail(dto.getEmail());
		user.setPassword(passwordEncoder.encode(dto.getPassword()));
		user.setPhone(dto.getPhone());
		user.setRole(dto.getRole() != null ? dto.getRole() : UserRole.CUSTOMER);

		User savedUser = repo.save(user);
		return toDTO(savedUser);
	}

	@Transactional(readOnly = true)
	public Page<UserDTO> getAllUsers(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAll(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	@Cacheable(value = "users", key = "#id")
	public UserDTO getOneUser(Long id) {
		User user = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found : " + id));
		return toDTO(user);
	}

	@Transactional
	@CachePut(value = "users", key = "#id")
	public UserDTO updateUser(Long id, UserDTO dto) {
		User user = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found : " + id));

		if (dto.getEmail() != null) {
			repo.findByEmail(dto.getEmail()).ifPresent(existingUser -> {
				if (!existingUser.getId().equals(id)) {
					throw new IllegalArgumentException("Email is already registered.");
				}
			});
		}

		user.setFirstName(dto.getFirstName());
		user.setLastName(dto.getLastName());
		user.setEmail(dto.getEmail());
		if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
			user.setPassword(passwordEncoder.encode(dto.getPassword()));
		}
		user.setPhone(dto.getPhone());
		if (dto.getRole() != null) {
			user.setRole(dto.getRole());
		}

		User updatedUser = repo.save(user);
		return toDTO(updatedUser);
	}

	@Transactional(readOnly = true)
	public Page<UserDTO> searchUsers(String keyword, int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo
				.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
						keyword, keyword, keyword, pageable)
				.map(this::toDTO);
	}

	@Transactional
	@CacheEvict(value = "users", key = "#id")
	public void deleteUser(Long id) {
		User user = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found : " + id));
		repo.delete(user);
	}

	private UserDTO toDTO(User user) {
		UserDTO dto = new UserDTO();
		dto.setId(user.getId());
		dto.setFirstName(user.getFirstName());
		dto.setLastName(user.getLastName());
		dto.setEmail(user.getEmail());
		// Password is never returned in API responses
		dto.setPhone(user.getPhone());
		dto.setRole(user.getRole());
		return dto;
	}
}
