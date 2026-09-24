/* Private macOS test-process probe, never a production clock adapter.
 * Inject only into an explicitly spawned test process. Host and monotonic clocks
 * remain untouched. Unset control delegates to libc; malformed control aborts.
 */
#include <stdint.h>
#include <stdlib.h>
#include <sys/time.h>
#include <time.h>

static int private_milliseconds(int64_t *value) {
  const char *text = getenv("STAGE4_PRIVATE_REALTIME_MS");
  if (text == NULL) return 0;
  if (*text == '\0') abort();
  int64_t result = 0;
  for (const char *cursor = text; *cursor != '\0'; cursor++) {
    if (*cursor < '0' || *cursor > '9') abort();
    int digit = *cursor - '0';
    if (result > (253402300799999LL - digit) / 10) abort();
    result = result * 10 + digit;
  }
  *value = result;
  return 1;
}

static int private_gettimeofday(struct timeval *restrict output,
                                void *restrict timezone) {
  int64_t milliseconds;
  if (!private_milliseconds(&milliseconds)) return gettimeofday(output, timezone);
  if (output != NULL) {
    output->tv_sec = (time_t)(milliseconds / 1000);
    output->tv_usec = (suseconds_t)((milliseconds % 1000) * 1000);
  }
  return 0;
}

static int private_clock_gettime(clockid_t clock_id, struct timespec *output) {
  int64_t milliseconds;
  if (clock_id != CLOCK_REALTIME || !private_milliseconds(&milliseconds)) {
    return clock_gettime(clock_id, output);
  }
  output->tv_sec = (time_t)(milliseconds / 1000);
  output->tv_nsec = (long)((milliseconds % 1000) * 1000000);
  return 0;
}

__attribute__((used)) static struct {
  const void *replacement;
  const void *original;
} private_interpositions[] __attribute__((section("__DATA,__interpose"))) = {
  {(const void *)&private_gettimeofday, (const void *)&gettimeofday},
  {(const void *)&private_clock_gettime, (const void *)&clock_gettime},
};
