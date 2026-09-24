import test from 'node:test';
import {registerRotateDiscoveryFixtures} from './.stage-05-b1-cleanup-rotate-fixtures-20260919.ts';
import {registerDownDiscoveryFixtures} from './.stage-05-b1-cleanup-down-fixtures-20260919.ts';
import {assertCleanupLocatorCoverage} from './.stage-05-b1-cleanup-discovery-checks-20260919.ts';
registerRotateDiscoveryFixtures();
registerDownDiscoveryFixtures();
test('all 40 cleanup/drain/recovery locators have nonempty controls on each driver',assertCleanupLocatorCoverage);
