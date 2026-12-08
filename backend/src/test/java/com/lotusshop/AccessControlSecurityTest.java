package com.lotusshop;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lotusshop.config.DataSeeder;
import com.lotusshop.model.Order;
import com.lotusshop.model.Product;
import com.lotusshop.repository.OrderRepository;
import com.lotusshop.repository.ProductRepository;
import com.lotusshop.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Full 12-Case Access Control & Security Regression Suite (TC-AC-01 .. TC-AC-12)
 * Verifies remediation of DEF-AC-001 through DEF-AC-010 on Release v2.0 Production.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AccessControlSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private DataSeeder dataSeeder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    private String adminToken;
    private String customerAToken; // minhanh (owns ORD-1001)
    private String ambassadorLotustLifeToken; // thaolien (owns AMB-LOTUSLIFE, NOT AMB-UEHGREEN)

    @BeforeEach
    void setUp() {
        dataSeeder.resetSeedData();
        adminToken = "Bearer " + jwtService.generateToken("admin", "ADMIN", null);
        customerAToken = "Bearer " + jwtService.generateToken("minhanh", "CUSTOMER", null);
        ambassadorLotustLifeToken = "Bearer " + jwtService.generateToken("thaolien", "AMBASSADOR", "AMB-LOTUSLIFE");
    }

    @Test
    void tcAc01_guestCanReadPublicLotusProductCatalog() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8));
    }

    @Test
    void tcAc02_guestCannotCreateProduct_returns401() throws Exception {
        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"SP Lậu\",\"category\":\"Trà & Dưỡng sinh\",\"price\":199000,\"stock\":5}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tcAc03_customerCannotDeleteProduct_returns403() throws Exception {
        Product any = productRepository.findAll().get(0);
        mockMvc.perform(delete("/api/products/" + any.getId())
                        .header(HttpHeaders.AUTHORIZATION, customerAToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void tcAc04_guestCannotViewAdminDashboardSummary_returns401() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tcAc05_customerCannotListAllSystemOrders_returns403() throws Exception {
        mockMvc.perform(get("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, customerAToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void tcAc06_customerCannotTransitionOrderStatus_returns403() throws Exception {
        Order ord1003 = orderRepository.findAll().stream()
                .filter(o -> "ORD-1003".equals(o.getOrderCode()))
                .findFirst()
                .orElseThrow();

        mockMvc.perform(patch("/api/orders/" + ord1003.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, customerAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void tcAc07_customerACannotCancelCustomerBOrder_blocksHorizontalIdorWith403() throws Exception {
        // ORD-1003 belongs to quocbao (0938112233), NOT minhanh (customerAToken)
        Order ord1003 = orderRepository.findAll().stream()
                .filter(o -> "ORD-1003".equals(o.getOrderCode()))
                .findFirst()
                .orElseThrow();

        mockMvc.perform(post("/api/orders/" + ord1003.getId() + "/customer-cancel")
                        .header(HttpHeaders.AUTHORIZATION, customerAToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void tcAc08_specialCharLookupRejectedFailClosedWith400() throws Exception {
        mockMvc.perform(get("/api/orders/lookup").param("phone", "@@@"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void tcAc09_customerCannotTriggerDatabaseSeedReset_returns403() throws Exception {
        mockMvc.perform(post("/api/seed/reset")
                        .header(HttpHeaders.AUTHORIZATION, customerAToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void tcAc10_tamperedJwtSignatureIsRejectedWith401() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer eyJhbGciOiJIUzI1NiJ9.tampered.signature"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tcAc11_ambassadorBCannotInspectAmbassadorACommissionDashboard_blocksHorizontalIdorWith403() throws Exception {
        // thaolien (AMB-LOTUSLIFE) tries to spy on AMB-UEHGREEN's commission & customers -> 403 Forbidden!
        mockMvc.perform(get("/api/ambassadors/AMB-UEHGREEN/dashboard")
                        .header(HttpHeaders.AUTHORIZATION, ambassadorLotustLifeToken))
                .andExpect(status().isForbidden());

        // Own dashboard AMB-LOTUSLIFE -> 200 OK
        mockMvc.perform(get("/api/ambassadors/AMB-LOTUSLIFE/dashboard")
                        .header(HttpHeaders.AUTHORIZATION, ambassadorLotustLifeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ambassador.code").value("AMB-LOTUSLIFE"));
    }

    @Test
    void tcAc12_validLoginIssuesJwtAndAdminAccessesProtectedEndpoints() throws Exception {
        String loginBody = objectMapper.writeValueAsString(Map.of(
                "username", "admin",
                "password", "Lotus@2026"
        ));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("ADMIN"));

        mockMvc.perform(get("/api/gift-requests")
                        .header(HttpHeaders.AUTHORIZATION, adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }
}
