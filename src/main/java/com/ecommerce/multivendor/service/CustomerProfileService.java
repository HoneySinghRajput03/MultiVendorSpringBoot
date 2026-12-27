package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.CustomerProfileDTO;
import com.ecommerce.multivendor.entity.CustomerProfile;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.repository.CustomerProfileRepository;
import com.ecommerce.multivendor.repository.UserRepository;

@Service
public class CustomerProfileService {

	@Autowired
	private CustomerProfileRepository repo;

	@Autowired
	private UserRepository userRepo;

	@Transactional
	public CustomerProfileDTO addCustomerProfile(CustomerProfileDTO dto) {
		User user = userRepo.findById(dto.getUserId())
				.orElseThrow(() -> new ResourceNotFoundException("User not found : " + dto.getUserId()));

		CustomerProfile customerProfile = new CustomerProfile();
		customerProfile.setAddress(dto.getAddress());
		customerProfile.setCity(dto.getCity());
		customerProfile.setState(dto.getState());
		customerProfile.setPincode(dto.getPincode());
		user.setCustomerProfile(customerProfile);

		CustomerProfile saved = repo.save(customerProfile);
		return toDTO(saved);
	}

	@Transactional(readOnly = true)
	public Page<CustomerProfileDTO> getAllCustomerProfiles(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAll(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	@Cacheable(value = "customerProfiles", key = "#id")
	public CustomerProfileDTO getOneCustomerProfile(Long id) {
		CustomerProfile profile = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Customer Profile not found : " + id));
		return toDTO(profile);
	}

	@Transactional
	@CachePut(value = "customerProfiles", key = "#id")
	public CustomerProfileDTO updateCustomerProfile(Long id, CustomerProfileDTO dto) {
		CustomerProfile profile = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Customer Profile not found : " + id));

		User user = userRepo.findById(dto.getUserId())
				.orElseThrow(() -> new ResourceNotFoundException("User not found : " + dto.getUserId()));

		profile.setAddress(dto.getAddress());
		profile.setCity(dto.getCity());
		profile.setState(dto.getState());
		profile.setPincode(dto.getPincode());
		user.setCustomerProfile(profile);

		CustomerProfile updated = repo.save(profile);
		return toDTO(updated);
	}

	@Transactional
	@CacheEvict(value = "customerProfiles", key = "#id")
	public void deleteCustomerProfile(Long id) {
		CustomerProfile profile = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Customer Profile not found : " + id));

		if (profile.getUser() != null) {
			profile.getUser().setCustomerProfile(null);
		}
		repo.delete(profile);
	}

	private CustomerProfileDTO toDTO(CustomerProfile profile) {
		CustomerProfileDTO dto = new CustomerProfileDTO();
		dto.setId(profile.getId());
		dto.setAddress(profile.getAddress());
		dto.setCity(profile.getCity());
		dto.setState(profile.getState());
		dto.setPincode(profile.getPincode());
		dto.setUserId(profile.getUser() != null ? profile.getUser().getId() : null);
		return dto;
	}
}
