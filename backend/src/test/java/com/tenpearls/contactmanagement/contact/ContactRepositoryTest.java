package com.tenpearls.contactmanagement.contact;

import static org.assertj.core.api.Assertions.assertThat;

import com.tenpearls.contactmanagement.contact.entity.Contact;
import com.tenpearls.contactmanagement.contact.entity.ContactEmail;
import com.tenpearls.contactmanagement.contact.entity.ContactPhone;
import com.tenpearls.contactmanagement.contact.repository.ContactRepository;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@DataJpaTest
class ContactRepositoryTest {

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;

    private User user;

    @BeforeEach
    void setUp() {
        user = userRepository.save(User.builder().email("owner@test.com").passwordHash("hash").build());

        Contact ali = Contact.builder().user(user).firstName("Ali").lastName("Khan").title("Engineer").build();
        ali.addEmail(ContactEmail.builder().label("work").email("ali@work.com").build());
        ali.addPhone(ContactPhone.builder().label("home").phone("03001112222").build());
        contactRepository.save(ali);

        contactRepository.save(Contact.builder().user(user).firstName("Sara").lastName("Ahmed").build());
    }

    @Test
    void findByUserId_returnsPagedContacts() {
        Page<Contact> page = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 1));

        assertThat(page.getTotalElements()).isEqualTo(2);
        assertThat(page.getContent()).hasSize(1);
    }

    @Test
    void search_matchesFirstOrLastNameIgnoringCase() {
        Page<Contact> byFirst = contactRepository.search(user.getId(), "ALI", PageRequest.of(0, 10));
        Page<Contact> byLast = contactRepository.search(user.getId(), "ahm", PageRequest.of(0, 10));

        assertThat(byFirst.getContent()).extracting(Contact::getFirstName).containsExactly("Ali");
        assertThat(byLast.getContent()).extracting(Contact::getFirstName).containsExactly("Sara");
    }

    @Test
    void findByIdAndUserId_doesNotReturnOtherUsersContact() {
        Long contactId = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 1))
                .getContent().get(0).getId();

        assertThat(contactRepository.findByIdAndUserId(contactId, user.getId())).isPresent();
        assertThat(contactRepository.findByIdAndUserId(contactId, -1L)).isEmpty();
    }
}
