# Accessibility Ready Testing

Plugin to support the accessibility-ready testing process.

[![Code Linting](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/main.yml/badge.svg)](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/main.yml) [![PHP Unit Tests](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/phpunit.yml/badge.svg)](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/phpunit.yml) [![E2E Tests](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/e2e.yml/badge.svg)](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/e2e.yml) ![Docs Built](https://github.com/wpaccessibility/accessibility-ready-testing/actions/workflows/build-docs.yml/badge.svg)  [![License](https://img.shields.io/badge/license-GPL--2.0%2B-green.svg)](https://www.gnu.org/license/gpl-2.0.html)

## Accessibility Ready Testing Build Environment

* Donate link: https://www.joedolson.com/donate/
* Tags: accessibility-ready, themes, wordpress
* Requires at least: 6.7
* Tested up to: 7.2
* Requires PHP: 8.1
* Stable tag: `0.1.0`
* License: GPLv2.
* License URI: http://www.gnu.org/licenses/gpl-2.0.html

This is the development environment for Accessibility Ready Testing.

## Landmark checks

The browser console reports outermost elements and non-whitespace text nodes in the body outside a qualifying landmark. Contents of reported elements are not reported separately. The head, script and link elements, the WordPress admin bar (`#wpadminbar`), and their contents are ignored. It also explains why an unnamed form or region does not qualify. Descendants of qualifying landmarks are not reported.

Name checks use `aria-label`, `aria-labelledby`, and `title`. They are a heuristic, not a complete accessible-name calculation.


## Contact

Bugs or feature development contributions should be made through the [GitHub repository](https://github.com/wpaccessibility/accessibility-ready-testing/issues)

## Authors

* [Joe Dolson](https://www.joedolson.com)

## Contributors

Contributors listed only since moving development to GitHub. [Github Contributors](https://github.com/wpaccessibility/accessibility-ready-testing/graphs/contributors)