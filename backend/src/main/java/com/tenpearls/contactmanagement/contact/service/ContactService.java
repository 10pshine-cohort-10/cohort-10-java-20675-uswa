package com.tenpearls.contactmanagement.contact.service;

import com.tenpearls.contactmanagement.common.exception.ResourceNotFoundException;
import com.tenpearls.contactmanagement.common.response.PageResponse;
import com.tenpearls.contactmanagement.contact.dto.ContactEmailDto;
import com.tenpearls.contactmanagement.contact.dto.ContactPhoneDto;
import com.tenpearls.contactmanagement.contact.dto.ContactRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactResponse;
import com.tenpearls.contactmanagement.contact.entity.Contact;
import com.tenpearls.contactmanagement.contact.entity.ContactEmail;
import com.tenpearls.contactmanagement.contact.entity.ContactPhone;
import com.tenpearls.contactmanagement.contact.repository.ContactRepository;
import com.tenpearls.contactmanagement.user.repository.UserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Every method is scoped to the logged-in user: a user can never see or change another user's contacts.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ContactService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public PageResponse<ContactResponse> list(Long userId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE),
                Sort.by("lastName", "firstName", "id"));

        Page<Contact> contacts = (search == null || search.isBlank())
                ? contactRepository.findByUserId(userId, pageable)
                : contactRepository.search(userId, search.trim(), pageable);

        return PageResponse.from(contacts.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public ContactResponse get(Long userId, Long contactId) {
        return toResponse(findOwned(userId, contactId));
    }

    @Transactional
    public ContactResponse create(Long userId, ContactRequest request) {
        Contact contact = Contact.builder()
                .user(userRepository.getReferenceById(userId))
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .title(blankToNull(request.title()))
                .build();
        addChildren(contact, request);

        Contact saved = contactRepository.save(contact);
        log.info("Contact created: id={}, userId={}", saved.getId(), userId);
        return toResponse(saved);
    }

    @Transactional
    public ContactResponse update(Long userId, Long contactId, ContactRequest request) {
        Contact contact = findOwned(userId, contactId);

        contact.setFirstName(request.firstName().trim());
        contact.setLastName(request.lastName().trim());
        contact.setTitle(blankToNull(request.title()));

        // Replace the lists; orphanRemoval deletes the old rows.
        contact.getEmails().clear();
        contact.getPhones().clear();
        addChildren(contact, request);

        // Flush so the response shows the new updatedAt value written by this transaction.
        contactRepository.flush();

        log.info("Contact updated: id={}, userId={}", contactId, userId);
        return toResponse(contact);
    }

    @Transactional
    public void delete(Long userId, Long contactId) {
        Contact contact = findOwned(userId, contactId);
        contactRepository.delete(contact);
        log.info("Contact deleted: id={}, userId={}", contactId, userId);
    }

    // "Not found" is also returned for other users' contacts, so ids can't be probed.
    private Contact findOwned(Long userId, Long contactId) {
        return contactRepository.findByIdAndUserId(contactId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found"));
    }

    private void addChildren(Contact contact, ContactRequest request) {
        List<ContactEmailDto> emails = request.emails() == null ? List.of() : request.emails();
        List<ContactPhoneDto> phones = request.phones() == null ? List.of() : request.phones();

        emails.forEach(e -> contact.addEmail(
                ContactEmail.builder().label(e.label().trim()).email(e.email().trim()).build()));
        phones.forEach(p -> contact.addPhone(
                ContactPhone.builder().label(p.label().trim()).phone(p.phone().trim()).build()));
    }

    private ContactResponse toResponse(Contact contact) {
        return new ContactResponse(
                contact.getId(),
                contact.getFirstName(),
                contact.getLastName(),
                contact.getTitle(),
                contact.getEmails().stream()
                        .map(e -> new ContactEmailDto(e.getLabel(), e.getEmail()))
                        .toList(),
                contact.getPhones().stream()
                        .map(p -> new ContactPhoneDto(p.getLabel(), p.getPhone()))
                        .toList(),
                contact.getCreatedAt(),
                contact.getUpdatedAt());
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
