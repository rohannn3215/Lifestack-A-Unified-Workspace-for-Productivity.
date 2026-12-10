package com.lifestack.sync;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class BackupSyncServiceTest {

    @Test
    void sortCodeFileRowsPlacesParentFoldersBeforeChildren() {
        UUID rootId = UUID.randomUUID();
        UUID childFolderId = UUID.randomUUID();
        UUID leafFileId = UUID.randomUUID();

        List<String> columns = List.of("id", "parent_id", "name");
        Object[] leaf = new Object[]{leafFileId, childFolderId, "Main.java"};
        Object[] childFolder = new Object[]{childFolderId, rootId, "src"};
        Object[] rootFolder = new Object[]{rootId, null, "java"};

        List<Object[]> sorted = BackupSyncService.sortCodeFileRowsByParent(
                columns,
                List.of(leaf, childFolder, rootFolder)
        );

        assertThat(sorted)
                .extracting(r -> (String) r[2])
                .containsExactly("java", "src", "Main.java");
    }

    @Test
    void disabledStatusReturnedWhenBackupUrlBlank() {
        BackupProperties props = new BackupProperties();
        BackupSyncService service = new BackupSyncService(null, props);

        BackupStatusResponse status = service.getStatus();
        assertThat(status.enabled()).isFalse();
        assertThat(status.status()).isEqualTo("DISABLED");
    }
}
