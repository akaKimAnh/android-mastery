import { references } from './references.ts'
import { logic } from './foundation/logic.ts'
import { types } from './foundation/types.ts'
import { functions } from './foundation/functions.ts'
import { stackHeap } from './foundation/stack.ts'
import { equality } from './foundation/equality.ts'
import { collectionCosts } from './foundation/collections.ts'
import { structures } from './foundation/structures.ts'
import { algorithms } from './foundation/algorithms.ts'
import { debugging } from './foundation/debugging.ts'
import { nullSafety } from './foundation/nulls.ts'
import { dataCopy } from './fresher/copy.ts'
import { generics } from './fresher/generics.ts'
import { lambdas } from './fresher/lambdas.ts'
import { oop } from './fresher/oop.ts'
import { scopeFunctions } from './fresher/scope.ts'
import { classes } from './fresher/classes.ts'
import { interfaces } from './fresher/interfaces.ts'
import { sealedTypes } from './fresher/sealed.ts'
import { extensions } from './fresher/extensions.ts'
import { transforms } from './fresher/transforms.ts'
import { inline } from './fresher/inline.ts'
import { delegation } from './fresher/delegation.ts'
import { dslReflection } from './fresher/dsl.ts'
import { interop } from './fresher/interop.ts'
import { androidBasics } from './fresher/android.ts'
import { coroutines } from './junior/coroutines.ts'
import { cancellation } from './junior/cancellation.ts'
import { flowOperators } from './junior/flow.ts'
import { flowState } from './junior/flow-state.ts'
import { viewModel } from './junior/viewmodel.ts'
import { architecture } from './junior/architecture.ts'
import { network } from './junior/network.ts'
import { persistence } from './junior/persistence.ts'
import { views } from './junior/views.ts'
import { composeState } from './junior/compose.ts'
import { composeScreen } from './junior/compose-screen.ts'
import { navigation3 } from './junior/navigation3.ts'
import { offlineFirst } from './middle/offline.ts'
import { solid } from './middle/solid.ts'
import { cleanArchitecture } from './middle/clean.ts'
import { androidTests } from './middle/testing.ts'
import { background } from './middle/background.ts'
import { uiPatterns } from './middle/ui-patterns.ts'
import { designPatterns } from './middle/patterns.ts'
import { dependencyInjection } from './middle/di.ts'
import { composeDeep } from './middle/compose-deep.ts'
import { localization } from './middle/localization.ts'
import { authentication } from './middle/authentication.ts'
import { concurrency } from './senior/concurrency.ts'
import { performance } from './senior/performance.ts'
import { security } from './senior/security.ts'
import { gradle } from './senior/gradle.ts'
import { modularization } from './senior/modularization.ts'
import { release } from './senior/release.ts'
import { reliability } from './senior/reliability.ts'
import { adaptive } from './senior/adaptive.ts'
import { systemDesign } from './staff/system.ts'
import { migrationStrategy } from './staff/migration.ts'
import { leadership } from './staff/leadership.ts'
import { multiplatform } from './staff/multiplatform.ts'
import { runtimeInternals } from './expert/runtime.ts'
import { ipcAndRendering } from './expert/ipc-render.ts'
import { compiler } from './expert/compiler.ts'
import { sdkDesign } from './expert/sdk.ts'
import { platformEvolution } from './expert/platform.ts'
import type { Lesson } from './schema.ts'

export const lessons: readonly Lesson[] = [logic, types, functions, nullSafety, references, stackHeap, equality,
  collectionCosts, structures, algorithms, debugging, classes, dataCopy, oop, interfaces, sealedTypes, extensions,
  transforms, lambdas, scopeFunctions, generics, inline, delegation, dslReflection, interop, androidBasics,
  coroutines, cancellation, flowOperators, flowState, viewModel, architecture, network, persistence,
  views, composeState, composeScreen, navigation3, solid, cleanArchitecture, uiPatterns, designPatterns, dependencyInjection,
  offlineFirst, background, androidTests, composeDeep, localization, authentication, concurrency, performance, security, gradle,
  modularization, release, reliability, adaptive, systemDesign, migrationStrategy, leadership, multiplatform, runtimeInternals,
  ipcAndRendering, compiler, sdkDesign, platformEvolution]
export const lessonsById = new Map(lessons.map(lesson => [lesson.id, lesson]))
export const lessonsByTopic = new Map<string, Lesson[]>()
for (const lesson of lessons) {
  const topicLessons = lessonsByTopic.get(lesson.topic) ?? []
  topicLessons.push(lesson)
  lessonsByTopic.set(lesson.topic, topicLessons)
}
