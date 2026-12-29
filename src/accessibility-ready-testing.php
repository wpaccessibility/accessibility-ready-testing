<?php
/**
 * Accessibility Ready Testing
 *
 * @package     Accessibility Ready Testing
 * @author      Joe Dolson
 * @copyright   2026 Joe Dolson
 * @license     GPL-2.0+
 *
 * @wordpress-plugin
 * Plugin Name: Accessibility Ready Testing
 * Plugin URI:  https://wpaccessibility.org/
 * Description: Get patterns defined by the theme.
 * Author:      Joseph C Dolson
 * Author URI:  https://www.joedolson.com
 * Text Domain: accessibility-ready-testing
 * License:     GPL-2.0+
 * License URI: http://www.gnu.org/license/gpl-2.0.txt
 * Domain Path: lang
 * Version:     0.1.0
 */

/*
	Copyright 2026 Joe Dolson

	This program is free software; you can redistribute it and/or modify
	it under the terms of the GNU General Public License as published by
	the Free Software Foundation; either version 2 of the License, or
	(at your option) any later version.

	This program is distributed in the hope that it will be useful,
	but WITHOUT ANY WARRANTY; without even the implied warranty of
	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
	GNU General Public License for more details.

	You should have received a copy of the GNU General Public License
	along with this program; if not, write to the Free Software
	Foundation, Inc., 51 Franklin St, Fifth Floor, Boston, MA  02110-1301  USA
*/

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_enqueue_scripts', 'wpart_enqueue_scripts' );
/**
 * Enqueue testing scripts.
 */
function wpart_enqueue_scripts() {
	wp_enqueue_script(
		'accessibility-ready-testing',
		plugins_url( 'js/testing.js', __FILE__ ),
		array(),
		filemtime( plugin_dir_path( __FILE__ ) . 'js/testing.js' ),
		true
	);
}

add_shortcode( 'theme_patterns', 'wpart_get_block_patterns' );
/**
 * Get all unique theme block patterns and render.
 * Makes testing theme block patterns more manageable.
 */
function wpart_get_block_patterns() {
	$registry = WP_Block_Patterns_Registry::get_instance();
	$patterns = $registry->get_all_registered();
	$names    = wp_list_pluck( $patterns, 'name' );

	$patterns_to_use = array();
	foreach ( $names as $name ) {
		$parts    = explode( '/', $name );
		$provider = $parts[0];
		if ( 'core' !== $provider ) {
			$pattern = $registry->get_registered( $name );
			// Skips patterns that contain other patterns. These lead to duplicate instances,
			// and mostly represent template parts or page templates.
			if ( ! str_contains( $pattern['content'], '<!-- wp:pattern' ) ) {
				$patterns_to_use[ $name ] = '<h2><code>' . $name . '</code></h2>' . PHP_EOL . apply_filters( 'the_content', $pattern['content'] );
			}
		}
	}
	$pattern_content = implode( PHP_EOL, $patterns_to_use );

	return $pattern_content;
}
