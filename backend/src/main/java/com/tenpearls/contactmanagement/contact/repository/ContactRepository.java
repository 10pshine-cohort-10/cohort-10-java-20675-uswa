package com.tenpearls.contactmanagement.contact.repository;

import com.tenpearls.contactmanagement.contact.entity.Contact;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    Page<Contact> findByUserId(Long userId, Pageable pageable);

    Optional<Contact> findByIdAndUserId(Long id, Long userId);

    @Query("""
            select c from Contact c
            where c.user.id = :userId
              and (lower(c.firstName) like lower(concat('%', :query, '%'))
                   or lower(c.lastName) like lower(concat('%', :query, '%')))
            """)
    Page<Contact> search(@Param("userId") Long userId,
                         @Param("query") String query,
                         Pageable pageable);
}
