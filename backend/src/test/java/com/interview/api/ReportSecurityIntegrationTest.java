package com.interview.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ReportSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String userOneToken;
    private String userTwoToken;

    @BeforeEach
    void setUpUsers() throws Exception {
        userOneToken = registerAndLogin("userone-" + UUID.randomUUID() + "@test.com");
        userTwoToken = registerAndLogin("usertwo-" + UUID.randomUUID() + "@test.com");
    }

    @Test
    void reportGenerationDeniedForOtherUsersInterview() throws Exception {
        UUID foreignInterviewId = UUID.randomUUID();

        mockMvc.perform(post("/reports/generate/" + foreignInterviewId)
                .header("Authorization", "Bearer " + userOneToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest());

        mockMvc.perform(post("/reports/generate/" + foreignInterviewId)
                .header("Authorization", "Bearer " + userTwoToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest());
    }

    private String registerAndLogin(String email) throws Exception {
        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "firstName": "Test",
                      "lastName": "User",
                      "email": "%s",
                      "password": "SecurePass123"
                    }
                    """.formatted(email)))
            .andExpect(status().isOk());

        MvcResult loginResult = mockMvc.perform(post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "%s",
                      "password": "SecurePass123"
                    }
                    """.formatted(email)))
            .andExpect(status().isOk())
            .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        return json.path("data").path("accessToken").asText();
    }
}
