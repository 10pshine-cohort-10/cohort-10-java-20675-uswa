package com.tenpearls.contactmanagement.contact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tenpearls.contactmanagement.common.exception.ResourceNotFoundException;
import com.tenpearls.contactmanagement.common.response.PageResponse;
import com.tenpearls.contactmanagement.contact.dto.ContactEmailDto;
import com.tenpearls.contactmanagement.contact.dto.ContactPhoneDto;
import com.tenpearls.contactmanagement.contact.dto.ContactRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactResponse;
import com.tenpearls.contactmanagement.contact.entity.Contact;
import com.tenpearls.contactmanagement.contact.entity.ContactEmail;
import com.tenpearls.contactmanagement.contact.repository.ContactRepository;
import com.tenpearls.contactmanagement.contact.service.ContactService;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactRepository contactRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ContactService contactService;

    private final User owner = User.builder().id(1L).email("owner@test.com").passwordHash("hash").build();

    private ContactRequest request(String firstName, String lastName) {
        return new ContactRequest(firstName, lastName, "Engineer",
                List.of(new ContactEmailDto("work", "ali@work.com")),
                List.of(new ContactPhoneDto("home", "03001112222")));
    }

    private Contact existingContact() {
        Contact contact = Contact.builder().id(5L).user(owner).firstName("Old").lastName("Name").build();
        contact.addEmail(ContactEmail.builder().label("personal").email("old@mail.com").build());
        return contact;
    }

    @Test
    void create_savesContactWithEmailsAndPhones() {
        when(userRepository.getReferenceById(1L)).thenReturn(owner);
        when(contactRepository.save(any(Contact.class))).thenAnswer(invocation -> {
            Contact saved = invocation.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        ContactResponse response = contactService.create(1L, request(" Ali ", "Khan"));

        assertThat(response.id()).isEqualTo(10L);
        assertThat(response.firstName()).isEqualTo("Ali");
        assertThat(response.emails()).hasSize(1);
        assertThat(response.phones()).hasSize(1);
    }

    @Test
    void get_ofAnotherUsersContact_throwsNotFound() {
        when(contactRepository.findByIdAndUserId(5L, 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> contactService.get(1L, 5L)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void update_replacesFieldsAndChildren() {
        Contact contact = existingContact();
        when(contactRepository.findByIdAndUserId(5L, 1L)).thenReturn(Optional.of(contact));

        ContactResponse response = contactService.update(1L, 5L, request("Ali", "Khan"));

        assertThat(response.firstName()).isEqualTo("Ali");
        assertThat(response.emails()).extracting(ContactEmailDto::email).containsExactly("ali@work.com");
        assertThat(response.phones()).hasSize(1);
    }

    @Test
    void delete_removesOwnedContact() {
        Contact contact = existingContact();
        when(contactRepository.findByIdAndUserId(5L, 1L)).thenReturn(Optional.of(contact));

        contactService.delete(1L, 5L);

        verify(contactRepository).delete(contact);
    }

    @Test
    void delete_ofMissingContact_throwsNotFound() {
        when(contactRepository.findByIdAndUserId(5L, 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> contactService.delete(1L, 5L)).isInstanceOf(ResourceNotFoundException.class);

        verify(contactRepository, never()).delete(any());
    }

    @Test
    void list_withoutSearch_usesPlainListing() {
        Pageable pageable = PageRequest.of(0, 10);
        when(contactRepository.findByUserId(eq(1L), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(existingContact()), pageable, 1));

        PageResponse<ContactResponse> page = contactService.list(1L, "  ", 0, 10);

        assertThat(page.totalElements()).isEqualTo(1);
        verify(contactRepository, never()).search(any(), any(), any());
    }

    @Test
    void list_withSearch_usesSearchQuery() {
        Pageable pageable = PageRequest.of(0, 10);
        when(contactRepository.search(eq(1L), eq("ali"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(existingContact()), pageable, 1));

        PageResponse<ContactResponse> page = contactService.list(1L, " ali ", 0, 10);

        assertThat(page.content()).hasSize(1);
        verify(contactRepository, never()).findByUserId(any(), any());
    }
}
