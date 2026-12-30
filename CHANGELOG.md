# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.4] - 2026-12-30

### Added

- Update to minahasa v0.0.17

## [0.0.3] - 2026-12-29

### Added

- Add support to HTTPS

## [0.0.2] - 2026-12-21

### Changed

- The repository example uses the global Minahasa CLI by default. The plugin continues to use the project's core through its existing peer dependency.

## [0.0.1] - 2026-12-20

### Changed

- Support Minahasa 0.0.14 while retaining the previous peer range. Update the minimal example for the separate CLI.

## [0.0.0] - 2026-12-19

### Added

- Provide `VirtualHost` and `VHostManager` for CLI and standalone multi-host servers, with aliases, wildcard matching, default hosts, and runtime membership changes.
- Export the `VHostOptions` and `VHostManagerOptions` types. Require a compatible `minahasa` version through the peer dependency.
