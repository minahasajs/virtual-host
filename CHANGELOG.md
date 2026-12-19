# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Support Minahasa 0.0.14 while retaining the previous peer range. Update the minimal example for the separate CLI. Target plugin version: 0.0.1.

## [0.0.0] - 2026-12-19

### Added

- Provide `VirtualHost` and `VHostManager` for CLI and standalone multi-host servers, with aliases, wildcard matching, default hosts, and runtime membership changes.
- Export the `VHostOptions` and `VHostManagerOptions` types. Require a compatible `minahasa` version through the peer dependency.
