package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.JwtService;
import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.AuthResponse;
import com.ecommerce.multivendor.dto.LoginRequest;
import com.ecommerce.multivendor.dto.RegisterRequest;
import com.ecommerce.multivendor.dto.UserDTO;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.entity.UserRole;
import com.ecommerce.multivendor.entity.Vendor;
import com.ecommerce.multivendor.repository.UserRepository;
import com.ecommerce.multivendor.repository.VendorRepository;

@Service
public class AuthService {

	@Autowired
	private UserRepository userRepo;

	@Autowired
	private VendorRepository vendorRepo;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private JwtService jwtService;

	@Transactional
	public AuthResponse register(RegisterRequest req) {
		String email = req.getEmail().trim().toLowerCase();
		if (userRepo.findByEmail(email).isPresent()) {
			throw new IllegalArgumentException("Email is already registered.");
		}
		if (req.getRole() == UserRole.ADMIN) {
			throw new IllegalArgumentException("Cannot self-register as ADMIN.");
		}

		UserRole role = req.getRole() != null ? req.getRole() : UserRole.CUSTOMER;

		User user = new User();
		user.setFirstName(req.getFirstName().trim());
		user.setLastName(req.getLastName().trim());
		user.setEmail(email);
		user.setPassword(passwordEncoder.encode(req.getPassword()));
		user.setPhone(req.getPhone());
		user.setRole(role);

		User saved = userRepo.save(user);
		Long vendorId = null;

		String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());
		return new AuthResponse(token, "Bearer", toUserDTO(saved), vendorId);
	}

	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest req) {
		String email = req.getEmail().trim().toLowerCase();
		User user = userRepo.findByEmail(email)
				.orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

		boolean matches = passwordEncoder.matches(req.getPassword(), user.getPassword());
		if (!matches) {
			throw new IllegalArgumentException("Invalid email or password.");
		}

		UserRole role = user.getRole() != null ? user.getRole() : UserRole.CUSTOMER;
		Long vendorId = vendorRepo.findByUserId(user.getId()).map(Vendor::getId).orElse(null);

		String token = jwtService.generateToken(user.getId(), user.getEmail(), role.name());
		return new AuthResponse(token, "Bearer", toUserDTO(user), vendorId);
	}

	@Transactional(readOnly = true)
	public AuthResponse getCurrentUser(String email) {
		User user = userRepo.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found."));
		Long vendorId = vendorRepo.findByUserId(user.getId()).map(Vendor::getId).orElse(null);
		return new AuthResponse(null, "Bearer", toUserDTO(user), vendorId);
	}

	private UserDTO toUserDTO(User user) {
		UserDTO dto = new UserDTO();
		dto.setId(user.getId());
		dto.setFirstName(user.getFirstName());
		dto.setLastName(user.getLastName());
		dto.setEmail(user.getEmail());
		dto.setPhone(user.getPhone());
		dto.setRole(user.getRole() != null ? user.getRole() : UserRole.CUSTOMER);
		return dto;
	}
}
