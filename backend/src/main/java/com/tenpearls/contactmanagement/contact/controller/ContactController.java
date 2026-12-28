package com.tenpearls.contactmanagement.contact.controller;

import com.tenpearls.contactmanagement.common.response.ApiResponse;
import com.tenpearls.contactmanagement.common.response.PageResponse;
import com.tenpearls.contactmanagement.contact.dto.ContactRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactResponse;
import com.tenpearls.contactmanagement.contact.service.ContactService;
import com.tenpearls.contactmanagement.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactService contactService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ContactResponse>>> list(
            Authentication authentication,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                contactService.list(CurrentUser.id(authentication), search, page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ContactResponse>> get(Authentication authentication,
                                                            @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success(contactService.get(CurrentUser.id(authentication), id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactResponse>> create(Authentication authentication,
                                                               @Valid @RequestBody ContactRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(
                "Contact created", contactService.create(CurrentUser.id(authentication), request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ContactResponse>> update(Authentication authentication,
                                                               @PathVariable("id") Long id,
                                                               @Valid @RequestBody ContactRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Contact updated", contactService.update(CurrentUser.id(authentication), id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(Authentication authentication,
                                                    @PathVariable("id") Long id) {
        contactService.delete(CurrentUser.id(authentication), id);
        return ResponseEntity.ok(ApiResponse.<Void>success("Contact deleted", null));
    }
}
