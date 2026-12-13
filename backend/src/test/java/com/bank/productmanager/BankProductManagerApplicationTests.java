package com.bank.productmanager;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

@SpringBootTest(
		classes = BankProductManagerApplication.class,
		webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
class BankProductManagerApplicationTests {

	@LocalServerPort
	private int port;

	@Test
	void applicationEndpointsWork() throws Exception {
		HttpClient client = HttpClient.newHttpClient();

		HttpResponse<String> rootResponse = client.send(
				request("/"),
				HttpResponse.BodyHandlers.ofString()
		);
		assertThat(rootResponse.statusCode()).isEqualTo(200);
		assertThat(rootResponse.body())
				.contains("\"service\":\"Fatra bank Product Manager API\"", "\"status\":\"running\"");

		HttpResponse<String> databaseResponse = client.send(
				request("/api/database/health"),
				HttpResponse.BodyHandlers.ofString()
		);
		assertThat(databaseResponse.statusCode()).isEqualTo(200);
		assertThat(databaseResponse.body()).contains("\"status\":\"connected\"", "\"result\":1");
	}

	private HttpRequest request(String path) {
		return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build();
	}
}
