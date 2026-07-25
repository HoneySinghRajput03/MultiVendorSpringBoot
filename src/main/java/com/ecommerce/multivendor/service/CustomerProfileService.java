package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.multivendor.dto.CustomerProfileDTO;
import com.ecommerce.multivendor.entity.CustomerProfile;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.repository.CustomerProfileRepository;
import com.ecommerce.multivendor.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

@Service
public class CustomerProfileService {

	@Autowired
	private CustomerProfileRepository repo;

	@Autowired
	private UserRepository userRepo;

	public CustomerProfileDTO addCustomerProfile(CustomerProfileDTO dto) {

		User user = userRepo.findById(dto.getUserId())
				.orElseThrow(() -> new RuntimeException("User not found : " + dto.getUserId()));

		CustomerProfile customerProfile = new CustomerProfile();

		customerProfile.setAddress(dto.getAddress());
		customerProfile.setCity(dto.getCity());
		customerProfile.setState(dto.getState());
		customerProfile.setPincode(dto.getPincode());
		customerProfile.setUser(user);

		CustomerProfile saved = repo.save(customerProfile);

		CustomerProfileDTO response = new CustomerProfileDTO();

		response.setId(saved.getId());
		response.setAddress(saved.getAddress());
		response.setCity(saved.getCity());
		response.setState(saved.getState());
		response.setPincode(saved.getPincode());
		response.setUserId(saved.getUser().getId());

		return response;
	}

	public Page<CustomerProfileDTO> getAllCustomerProfiles(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<CustomerProfile> profiles = repo.findAll(pageable);

		return profiles.map(profile -> {

			CustomerProfileDTO dto = new CustomerProfileDTO();

			dto.setId(profile.getId());
			dto.setAddress(profile.getAddress());
			dto.setCity(profile.getCity());
			dto.setState(profile.getState());
			dto.setPincode(profile.getPincode());
			dto.setUserId(profile.getUser().getId());

			return dto;
		});
	}

	@Cacheable(value = "customerProfiles", key = "#id")
	public CustomerProfileDTO getOneCustomerProfile(Long id) {

		CustomerProfile profile = repo.findById(id)
				.orElseThrow(() -> new RuntimeException("Customer Profile not found : " + id));

		CustomerProfileDTO dto = new CustomerProfileDTO();

		dto.setId(profile.getId());
		dto.setAddress(profile.getAddress());
		dto.setCity(profile.getCity());
		dto.setState(profile.getState());
		dto.setPincode(profile.getPincode());
		dto.setUserId(profile.getUser().getId());

		return dto;
	}

	@CachePut(value = "customerProfiles", key = "#id")
	public CustomerProfileDTO updateCustomerProfile(Long id, CustomerProfileDTO dto) {

		CustomerProfile profile = repo.findById(id)
				.orElseThrow(() -> new RuntimeException("Customer Profile not found : " + id));

		User user = userRepo.findById(dto.getUserId())
				.orElseThrow(() -> new RuntimeException("User not found : " + dto.getUserId()));

		profile.setAddress(dto.getAddress());
		profile.setCity(dto.getCity());
		profile.setState(dto.getState());
		profile.setPincode(dto.getPincode());
		profile.setUser(user);

		CustomerProfile updated = repo.save(profile);

		CustomerProfileDTO response = new CustomerProfileDTO();

		response.setId(updated.getId());
		response.setAddress(updated.getAddress());
		response.setCity(updated.getCity());
		response.setState(updated.getState());
		response.setPincode(updated.getPincode());
		response.setUserId(updated.getUser().getId());

		return response;
	}

	@CacheEvict(value = "customerProfiles", key = "#id")
	public void deleteCustomerProfile(Long id) {

		CustomerProfile profile = repo.findById(id)
				.orElseThrow(() -> new RuntimeException("Customer Profile not found : " + id));

		repo.delete(profile);
	}
}