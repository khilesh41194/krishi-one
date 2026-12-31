# KRISHI ONE — MVP source starter

A Flutter multi-platform starter for Android, iOS, Windows and Web. Includes an offline-first UI shell, a locally persisted community feed demo, a farm cost/profit calculator, Smart Farming section and an Admin Console UI scaffold.

## Included in this delivery
- Flutter app shell with responsive Material 3 navigation
- Dashboard, Smart Farming, Community, Calculators and Admin screens
- Community demo posts persisted locally with `shared_preferences`
- Farm cost / revenue / profit calculator (runs locally)
- Supabase PostgreSQL schema and baseline Row Level Security policies in `supabase/schema.sql`
- Architecture and production checklist in `docs/architecture.md`

## Run locally
Install Flutter stable and platform toolchains, then:

```bash
flutter pub get
flutter run -d chrome        # Web
flutter run -d windows       # Windows (on Windows with desktop enabled)
flutter run -d android       # Android device/emulator
flutter run -d ios           # macOS with Xcode and iOS simulator/device
```

Build commands:

```bash
flutter build apk --release
flutter build appbundle --release
flutter build ios --release
flutter build windows --release
flutter build web --release
```

## Offline behaviour in this MVP
- Calculator runs entirely on-device.
- Community demo posts are stored on-device in SharedPreferences.
- Smart Farming screens are currently UI scaffolds; crop/farm records need a local database and sync queue before production.
- No real-time social sync, login, weather, mandi or media upload is connected yet.

## Supabase setup (next integration step)
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor on a staging project.
3. Configure Auth providers (email/OTP) and storage buckets with strict policies.
4. Add Flutter Supabase client integration using only the project URL and anon key.
5. Keep service-role credentials on trusted server infrastructure only.
6. Add server-verified admin claims and role-gated policies before enabling Admin actions.

## Important
This is a source-code starter and functional local prototype, not a deployed production service or signed APK. Do not use the sample UI for real pesticide prescriptions or claim that sample data is live. Security review, tests, real data integrations, privacy policy, terms, backups, monitoring and store signing are required before public release.
