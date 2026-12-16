<?php
declare(strict_types=1);

final class LocalFootnotesExtension extends Minz_Extension {
	public function init(): void {
		parent::init();
		Minz_View::appendScript($this->getFileUrl('local-footnotes.js'), async: false);

		if (defined(Minz_HookType::class . '::SimplepieBeforeInit')) {
			$this->registerHook(Minz_HookType::SimplepieBeforeInit, static function (FreshRSS_SimplePieCustom $simplePie): void {
				// Save legacy anchor names as data-sanitized-name alongside FreshRSS's existing renamed attributes.
				$simplePie->rename_attributes(array_unique([...$simplePie->sanitize->rename_attributes, 'name']));
			});
		}
	}
}
