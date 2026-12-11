package com.dolbaia.ledger.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.handler.SimpleUrlHandlerMapping;
import org.springframework.web.servlet.resource.CachingResourceResolver;
import org.springframework.web.servlet.resource.ResourceHttpRequestHandler;

import com.dolbaia.ledger.support.DatabaseTest;

/**
 * The SPA fallback. Paths are chosen by anonymous clients, so nothing may be
 * kept per path. The built app is not on the test classpath, so the test
 * writes a stand-in index.html there and removes it afterwards (a test
 * resource would also be served by DevServer).
 */
class SpaConfigIT extends DatabaseTest {

    static Path index;
    static boolean createdIndex;
    static boolean createdFolder;

    @BeforeAll
    static void writeIndex() throws Exception {
        Path classes = Path.of(SpaConfigIT.class.getProtectionDomain().getCodeSource().getLocation().toURI());
        index = classes.resolve("static/index.html");
        if (Files.exists(index)) return;
        createdFolder = !Files.isDirectory(index.getParent());
        Files.createDirectories(index.getParent());
        Files.writeString(index, "<!doctype html><title>spa</title>");
        createdIndex = true;
    }

    @AfterAll
    static void removeIndex() throws Exception {
        if (createdIndex) Files.delete(index);
        if (createdFolder) Files.delete(index.getParent());
    }

    @Autowired @Qualifier("resourceHandlerMapping") HandlerMapping resourceHandlers;

    int cachedEntries() {
        Map<String, ?> handlers = ((SimpleUrlHandlerMapping) resourceHandlers).getHandlerMap();
        ResourceHttpRequestHandler spa = (ResourceHttpRequestHandler) handlers.get("/**");
        return spa.getResourceResolvers().stream()
                .filter(CachingResourceResolver.class::isInstance)
                .mapToInt(resolver -> ((Map<?, ?>) ((CachingResourceResolver) resolver).getCache().getNativeCache()).size())
                .sum();
    }

    @Test
    void unknownPathsGetTheAppWithoutGrowingAnyCache() throws Exception {
        int before = cachedEntries();
        for (int page = 0; page < 50; page++) {
            mvc.perform(get("/no-such-page/" + page))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("<title>spa</title>")));
        }
        assertThat(cachedEntries()).isEqualTo(before);
    }

    @Test
    void unknownApiPathsAreNotTheApp() throws Exception {
        mvc.perform(get("/api/no-such-route").with(owner())).andExpect(status().isNotFound());
    }
}
