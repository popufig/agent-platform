import test from 'node:test';
import {registerStartupDiscoveryFixtures} from './.stage-05-b1-startup-startup-fixtures-20260919.ts';
import {registerCaptureDiscoveryFixtures} from './.stage-05-b1-startup-capture-fixtures-20260919.ts';
import {assertStartupLocatorCoverage} from './.stage-05-b1-startup-discovery-checks-20260919.ts';
registerStartupDiscoveryFixtures();registerCaptureDiscoveryFixtures();
test('all 28 ordinary-startup/capture-recovery queries have nonempty native controls on both drivers',assertStartupLocatorCoverage);
