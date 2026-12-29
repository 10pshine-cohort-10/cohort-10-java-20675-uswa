package com.tenpearls.contactmanagement.contact;

import static com.tenpearls.contactmanagement.support.TestAuth.bearer;
import static com.tenpearls.contactmanagement.support.TestAuth.registerAndGetToken;
import static com.tenpearls.contactmanagement.support.TestAuth.uniqueEmail;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/**
 * End-to-end tests of the contacts API (controller, validation, security, service and H2 database).
 */
@SpringBootTest
@AutoConfigureMockMvc
class ContactControllerTest {

    private static final Pattern ID = Pattern.compile("\"id\":(\\d+)");

    @Autowired
    private MockMvc mockMvc;

    private static String contactJson(String firstName, String lastName) {
        return "{\"firstName\":\"" + firstName + "\",\"lastName\":\"" + lastName + "\",\"title\":\"Engineer\","
                + "\"emails\":[{\"label\":\"work\",\"email\":\"" + firstName.toLowerCase() + "@work.com\"}],"
                + "\"phones\":[{\"label\":\"home\",\"phone\":\"03001112222\"}]}";
    }

    private String createContact(String token, String firstName, String lastName) throws Exception {
        String response = mockMvc.perform(post("/api/contacts")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(contactJson(firstName, lastName)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Matcher matcher = ID.matcher(response);
        if (!matcher.find()) {
            throw new IllegalStateException("No contact id in response");
        }
        return matcher.group(1);
    }

    @Test
    void create_returnsCreatedContact() throws Exception {
        String token = registerAndGetToken(mockMvc, uniqueEmail());

        mockMvc.perform(post("/api/contacts")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(contactJson("Ali", "Khan")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.firstName").value("Ali"))
                .andExpect(jsonPath("$.data.emails[0].label").value("work"))
                .andExpect(jsonPath("$.data.phones[0].phone").value("03001112222"));
    }

    @Test
    void create_withBlankFirstName_returnsFieldErrors() throws Exception {
        String token = registerAndGetToken(mockMvc, uniqueEmail());

        mockMvc.perform(post("/api/contacts")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\" \",\"lastName\":\"Khan\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.firstName").exists());
    }

    @Test
    void create_withNullEmailElement_returnsBadRequest() throws Exception {
        String token = registerAndGetToken(mockMvc, uniqueEmail());

        mockMvc.perform(post("/api/contacts")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Ali\",\"lastName\":\"Khan\",\"emails\":[null]}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void list_isPaginatedAndSearchable() throws Exception {
        String token = registerAndGetToken(mockMvc, uniqueEmail());
        createContact(token, "Ali", "Khan");
        createContact(token, "Sara", "Ahmed");

        mockMvc.perform(get("/api/contacts?size=1").header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(2))
                .andExpect(jsonPath("$.data.content.length()").value(1));

        mockMvc.perform(get("/api/contacts?search=ali").header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].firstName").value("Ali"));

        mockMvc.perform(get("/api/contacts?search=ahmed").header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].lastName").value("Ahmed"));
    }

    @Test
    void list_withoutToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/contacts")).andExpect(status().isUnauthorized());
    }

    @Test
    void list_onlyShowsOwnContacts() throws Exception {
        String ownerToken = registerAndGetToken(mockMvc, uniqueEmail());
        String otherToken = registerAndGetToken(mockMvc, uniqueEmail());
        createContact(ownerToken, "Ali", "Khan");

        mockMvc.perform(get("/api/contacts").header("Authorization", bearer(otherToken)))
                .andExpect(jsonPath("$.data.totalElements").value(0));
    }

    @Test
    void get_ofAnotherUsersContact_returnsNotFound() throws Exception {
        String ownerToken = registerAndGetToken(mockMvc, uniqueEmail());
        String otherToken = registerAndGetToken(mockMvc, uniqueEmail());
        String id = createContact(ownerToken, "Ali", "Khan");

        mockMvc.perform(get("/api/contacts/" + id).header("Authorization", bearer(ownerToken)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/contacts/" + id).header("Authorization", bearer(otherToken)))
                .andExpect(status().isNotFound());
    }

    @Test
    void update_replacesFieldsAndChildren() throws Exception {
        String token = registerAndGetToken(mockMvc, uniqueEmail());
        String id = createContact(token, "Ali", "Khan");

        mockMvc.perform(put("/api/contacts/" + id)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Ahmad\",\"lastName\":\"Raza\",\"emails\":[],\"phones\":[]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.firstName").value("Ahmad"))
                .andExpect(jsonPath("$.data.emails.length()").value(0))
                .andExpect(jsonPath("$.data.phones.length()").value(0));
    }

    @Test
    void delete_removesContact() throws Exception {
        String token = registerAndGetToken(mockMvc, uniqueEmail());
        String id = createContact(token, "Ali", "Khan");

        mockMvc.perform(delete("/api/contacts/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/contacts/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isNotFound());
    }
}
