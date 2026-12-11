package com.dolbaia.ledger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

import org.junit.jupiter.api.Test;

/** The dev server publishes its login and session secret, so it must not listen on the network by default. */
class DevServerTest {

    @Test
    void listensOnlyOnThisMachineUnlessToldOtherwise() {
        assumeTrue(System.getenv("SERVER_ADDRESS") == null, "SERVER_ADDRESS is set in this environment");
        String before = System.getProperty("server.address");
        try {
            System.clearProperty("server.address");
            DevServer.listenLocallyUnlessSet();
            assertThat(System.getProperty("server.address")).isEqualTo("127.0.0.1");

            System.setProperty("server.address", "0.0.0.0");
            DevServer.listenLocallyUnlessSet();
            assertThat(System.getProperty("server.address")).isEqualTo("0.0.0.0");
        } finally {
            if (before == null) System.clearProperty("server.address");
            else System.setProperty("server.address", before);
        }
    }
}
