package com.example.circuit_designer.util;

import java.io.IOException;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Stream;

/**
 * Makes the target directory an exact mirror of the source directory
 * using the minimum number of copy / delete operations.
 *
 * - Missing files/folders in target are created.
 * - Files/folders in target that don't exist in source are deleted.
 * - Files present in both are re-copied ONLY if size or last-modified time differ.
 * - Identical files are left untouched.
 *
 * Usage: java DirectorySync <sourceDir> <targetDir> [--dry-run]
 */
public class DirectorySync {

    private final boolean dryRun;
    private int created, updated, deleted, skipped;

    public DirectorySync(boolean dryRun) {
        this.dryRun = dryRun;
    }

    public static void syncSourceAndTarget(Path source, Path target, boolean dryRun) throws IOException {
//        if (args.length < 2) {
//            System.err.println("Usage: java DirectorySync <sourceDir> <targetDir> [--dry-run]");
//            System.exit(1);
//        }
//
//        Path source = Paths.get(args[0]).toAbsolutePath().normalize();
//        Path target = Paths.get(args[1]).toAbsolutePath().normalize();
//        boolean dryRun = args.length > 2 && args[2].equalsIgnoreCase("--dry-run");

        if (!Files.isDirectory(source)) {
            System.err.println("Source is not a directory: " + source);
            System.exit(1);
        }
        // Safety: prevent syncing a directory into itself / its parent
        if (target.startsWith(source) || source.startsWith(target)) {
            System.err.println("Source and target must not be nested inside each other.");
            System.exit(1);
        }

        DirectorySync sync = new DirectorySync(dryRun);
        sync.sync(source, target);
        sync.printSummary();
    }

    /** Entry point: ensures target root exists, then syncs recursively. */
    public void sync(Path source, Path target) throws IOException {
        if (!Files.exists(target, LinkOption.NOFOLLOW_LINKS)) {
            log("CREATE DIR ", target);
            if (!dryRun) Files.createDirectories(target);
            created++;
        } else if (!Files.isDirectory(target, LinkOption.NOFOLLOW_LINKS)) {
            log("REPLACE FILE WITH DIR", target);
            if (!dryRun) {
                Files.delete(target);
                Files.createDirectories(target);
            }
            deleted++;
            created++;
        }
        syncDirectory(source, target);
    }

    private void syncDirectory(Path srcDir, Path tgtDir) throws IOException {
        Map<String, Path> srcEntries = listChildren(srcDir);
        Map<String, Path> tgtEntries = Files.exists(tgtDir) ? listChildren(tgtDir) : new HashMap<>();

        // 1. Delete anything in target that is not in source
        for (Map.Entry<String, Path> e : tgtEntries.entrySet()) {
            if (!srcEntries.containsKey(e.getKey())) {
                deleteRecursively(e.getValue());
            }
        }

        // 2. Create / update everything from source
        for (Map.Entry<String, Path> e : srcEntries.entrySet()) {
            Path src = e.getValue();
            Path tgt = tgtDir.resolve(e.getKey());
            boolean tgtExists = Files.exists(tgt, LinkOption.NOFOLLOW_LINKS);

            if (Files.isDirectory(src)) {
                if (tgtExists && !Files.isDirectory(tgt, LinkOption.NOFOLLOW_LINKS)) {
                    // type mismatch: target is a file, source is a folder
                    deleteRecursively(tgt);
                    tgtExists = false;
                }
                if (!tgtExists) {
                    log("CREATE DIR ", tgt);
                    if (!dryRun) Files.createDirectories(tgt);
                    created++;
                }
                syncDirectory(src, tgt);
            } else {
                if (tgtExists && Files.isDirectory(tgt, LinkOption.NOFOLLOW_LINKS)) {
                    // type mismatch: target is a folder, source is a file
                    deleteRecursively(tgt);
                    tgtExists = false;
                }
                if (!tgtExists) {
                    log("CREATE FILE", tgt);
                    copyFile(src, tgt);
                    created++;
                } else if (isDifferent(src, tgt)) {
                    log("UPDATE FILE", tgt);
                    copyFile(src, tgt);
                    updated++;
                } else {
                    skipped++;
                }
            }
        }
    }

    /** Files differ if size or last-modified time differ. */
    private boolean isDifferent(Path src, Path tgt) throws IOException {
        if (Files.size(src) != Files.size(tgt)) {
            return true;
        }
        long srcTime = Files.getLastModifiedTime(src).toMillis();
        long tgtTime = Files.getLastModifiedTime(tgt).toMillis();
        return srcTime != tgtTime;
    }

    /** Copies file and preserves last-modified time so later runs see them as identical. */
    private void copyFile(Path src, Path tgt) throws IOException {
        if (dryRun) return;
        Files.copy(src, tgt,
                StandardCopyOption.REPLACE_EXISTING,
                StandardCopyOption.COPY_ATTRIBUTES);
    }

    private Map<String, Path> listChildren(Path dir) throws IOException {
        Map<String, Path> map = new HashMap<>();
        try (Stream<Path> stream = Files.list(dir)) {
            stream.forEach(p -> map.put(p.getFileName().toString(), p));
        }
        return map;
    }

    private void deleteRecursively(Path path) throws IOException {
        log("DELETE     ", path);
        if (dryRun) {
            deleted++;
            return;
        }
        // walkFileTree does not follow symlinks by default, so links are removed, not their targets
        Files.walkFileTree(path, new SimpleFileVisitor<Path>() {
            @Override
            public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException {
                Files.delete(file);
                return FileVisitResult.CONTINUE;
            }

            @Override
            public FileVisitResult postVisitDirectory(Path dir, IOException exc) throws IOException {
                Files.delete(dir);
                return FileVisitResult.CONTINUE;
            }
        });
        deleted++;
    }

    private void log(String action, Path path) {
        System.out.println((dryRun ? "[DRY-RUN] " : "") + action + " : " + path);
    }

    private void printSummary() {
        if (hasChanges()) {
            System.out.println();
            System.out.println("---- Sync complete" + (dryRun ? " (dry run)" : "") + " ----");
            System.out.println("Created   : " + created);
            System.out.println("Updated   : " + updated);
            System.out.println("Deleted   : " + deleted);
            System.out.println("Unchanged : " + skipped);
        }
    }

    private boolean hasChanges() {
        return created != 0 || updated != 0 || deleted != 0;
    }
}