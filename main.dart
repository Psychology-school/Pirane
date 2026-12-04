import 'package:flutter/material.dart';

void main() => runApp(const PiranehApp());

class PiranehApp extends StatelessWidget {
  const PiranehApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'پیرانه',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF176B63)),
        useMaterial3: true,
        fontFamily: 'Tahoma',
      ),
      home: const PiranehHome(),
    );
  }
}

class PiranehHome extends StatefulWidget {
  const PiranehHome({super.key});

  @override
  State<PiranehHome> createState() => _PiranehHomeState();
}

class _PiranehHomeState extends State<PiranehHome> {
  final List<Map<String, dynamic>> tasks = [
    {'title': '۱۰ دقیقه تمرین توجه', 'done': true},
    {'title': 'ثبت یک موقعیت هیجانی', 'done': false},
    {'title': 'گام اول یک کار عقب‌افتاده', 'done': false},
  ];

  final List<(String, String, IconData)> modules = const [
    ('مرکز ارزیابی', 'خودسنجی‌های ساختاریافته و خودشناسی', Icons.track_changes),
    ('آزمایشگاه تمرین', 'تقویت مهارت‌های شناختی و تنظیم هیجان', Icons.science_outlined),
    ('دستیار هوشمند', 'همراهی فکری با حفظ مرزهای حرفه‌ای', Icons.auto_awesome),
    ('پلنر و مسیر رشد', 'برنامه روزانه و پیگیری هدف‌ها', Icons.checklist_rtl),
    ('زوج و خانواده', 'تمرین گفت‌وگو و چرخه تعامل', Icons.favorite_border),
    ('کودک و والدین', 'مسیر رشدی کودک و گزارش والدین', Icons.child_care),
    ('رویدادها و کارگاه‌ها', 'کارگاه‌های آنلاین و حضوری', Icons.event_available),
    ('مدرسه پیرانه', 'دوره‌های آموزشی و مسیر یادگیری', Icons.school_outlined),
    ('باشگاه و انجمن', 'گفت‌وگو و چالش‌های رشد اعضا', Icons.groups_outlined),
    ('مربیان و کوچ‌ها', 'همراهی هدفمند و کوچینگ', Icons.support_agent),
    ('نوبت‌دهی و جلسات', 'رزرو و پیگیری جلسات', Icons.calendar_month),
    ('پیام‌ها و اعلان‌ها', 'ارتباط و یادآوری‌ها', Icons.mail_outline),
    ('پروفایل و پرونده', 'اطلاعات پایه و حریم خصوصی', Icons.person_outline),
    ('کتابخانه و رسانه', 'صوت، ویدئو و منابع منتخب', Icons.library_books_outlined),
    ('عامل‌های هوشمند', 'دستیارهای عملیاتی با تأیید انسانی', Icons.smart_toy_outlined),
    ('محتوا و انتشار', 'مقالات و یادداشت‌های آموزشی', Icons.article_outlined),
    ('کاربران، مالی و درمانگران', 'مدیریت نقش‌ها، حساب‌ها و تنظیمات', Icons.admin_panel_settings_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    final doneCount = tasks.where((t) => t['done'] == true).length;
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(
          title: const Row(
            children: [
              CircleAvatar(
                backgroundColor: Color(0xFF142C2D),
                foregroundColor: Color(0xFFD7EEE6),
                child: Text('پ', style: TextStyle(fontWeight: FontWeight.bold)),
              ),
              SizedBox(width: 10),
              Text('پیرانه | زیست‌بوم رشد انسان'),
            ],
          ),
        ),
        body: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: const Color(0xFF142C2D),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'خودت را عمیق‌تر بشناس؛ آگاهانه‌تر انتخاب کن.',
                    style: TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'پیشرفت امروز پلنر: $doneCount از ${tasks.length} گام انجام‌شده',
                    style: const TextStyle(color: Color(0xFFD7EEE6)),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            const Text('برنامه امروز (قابل تیک زدن)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
            ...List.generate(tasks.length, (i) {
              return CheckboxListTile(
                value: tasks[i]['done'] as bool,
                title: Text(tasks[i]['title'] as String),
                onChanged: (val) => setState(() => tasks[i]['done'] = val ?? false),
              );
            }),
            const Divider(),
            const Text('بخش‌های زیست‌بوم پیرانه', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
            const SizedBox(height: 8),
            ...modules.map(
              (m) => Card(
                child: ListTile(
                  leading: Icon(m.$3, color: const Color(0xFF176B63)),
                  title: Text(m.$1),
                  subtitle: Text(m.$2),
                  trailing: const Icon(Icons.chevron_left),
                  onTap: () => ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('بخش «${m.$1}» آماده استفاده و اتصال به سرور است.')),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
