import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const persistence = kotlinLesson({
  id: 'android-room-and-storage', topic: 'persistence', title: 'SQL, Room, transaction, migration và DataStore',
  level: 2, module: 'Dữ liệu và mạng', prerequisites: ['android-viewmodel-saved-state', 'kotlin-collection-costs'], minutes: 75,
  overview: 'Chọn nơi lưu dựa trên quan hệ dữ liệu và cách truy vấn. Khi đổi cấu trúc cơ sở dữ liệu, hãy giữ dữ liệu cũ và các ràng buộc cần thiết.',
  assumptions: 'Mẫu Room chọn androidx.room:room-runtime:2.8.4 và androidx.room:room-compiler cùng phiên bản qua KSP, dùng SupportSQLiteDatabase cho migration. Mẫu Preferences dùng AndroidX DataStore 1.1.7; file Android dùng Context và kotlinx.coroutines.',
  objectives: ['Chọn khóa, index và join theo cách đọc dữ liệu.', 'Dùng DAO, relation, transaction và migration.', 'Chọn Room, DataStore hoặc file theo cam kết của API.'],
  definitions: [
    ['Entity và DAO', 'Entity ánh xạ bảng SQLite. DAO đại diện thao tác query/ghi có chữ ký kiểu, được Room kiểm SQL lúc sinh mã.'],
    ['Transaction', 'Nhóm thao tác database được commit cùng nhau hoặc rollback khi thất bại. Một relation @Relation có thể cần nhiều query cho một lần đọc.'],
    ['Migration', 'Chuyển schema từ version cũ sang mới, kiểm rằng dữ liệu cũ vẫn đọc được và schema kết quả khớp schema Room.'],
  ],
  mechanism: [
    'Bảng cần primary key ổn định. Quan hệ 1-n dùng foreign key ở bảng con; index cột foreign key hữu ích cho join/lookup phổ biến. Dùng tham số query Room thay vì nối dữ liệu người dùng vào SQL. Thêm ORDER BY khi UI cần thứ tự ổn định.',
    'Dùng projection query chỉ lấy cột UI cần nếu chi phí quan trọng. Với @Embedded + @Relation, đặt @Transaction cho query quan hệ để đọc snapshot nhất quán. Đối với cập nhật nhiều bảng, bọc cùng transaction và tránh giữ transaction trong lúc gọi mạng.',
    'Khi thêm cột NOT NULL vào bảng đang có dòng, thiết lập default hợp lý hoặc backfill trước khi áp constraint. Export schema mỗi version, register migration, và test mở database version cũ với dữ liệu thật của fixture. Destructive migration chỉ hợp khi contract cho phép mất toàn bộ dữ liệu, chẳng hạn cache tái tạo.',
    'DataStore phù hợp cấu hình nhỏ với Flow và cập nhật nhất quán. Giữ một instance đúng scope cho mỗi file theo loại được chọn. File app-specific phù hợp payload opaque; filesDir cho dữ liệu cần tồn tại đến khi xóa app/data, cacheDir cho nội dung có thể mất. Ghi tệp lớn ngoài Main và dùng chiến lược atomic khi cần giữ bản cũ nếu ghi lỗi.',
  ],
  examples: [
    ['Room relation 1–n', 'Trong ứng dụng Android riêng, tạo BoardDb version 1 chứa Shelf và Book. Đọc một kệ cùng mọi sách.',
      `import androidx.room.*

@Entity
data class Shelf(@PrimaryKey val id: String, val title: String)

@Entity(
    foreignKeys = [ForeignKey(
        entity = Shelf::class, parentColumns = ["id"], childColumns = ["shelfId"],
        onDelete = ForeignKey.CASCADE
    )],
    indices = [Index("shelfId")]
)
data class Book(@PrimaryKey val id: String, val shelfId: String, val title: String)

data class ShelfWithBooks(
    @Embedded val shelf: Shelf,
    @Relation(parentColumn = "id", entityColumn = "shelfId")
    val books: List<Book>
)

@Dao
interface ShelfDao {
    @Upsert suspend fun writeShelf(shelf: Shelf)
    @Upsert suspend fun writeBook(book: Book)
    @Transaction
    @Query("SELECT * FROM Shelf WHERE id = :id")
    suspend fun read(id: String): ShelfWithBooks?
}

@Database(entities = [Shelf::class, Book::class], version = 1)
abstract class BoardDb : RoomDatabase() {
    abstract fun shelves(): ShelfDao
}`, 'Ghi Shelf("S", "Tech") rồi Book("B", "S", "Kotlin"), read("S") chứa Tech và sách B. read("unknown") trả null.',
      'Foreign key bảo vệ quan hệ. Transaction đọc các query sinh cho relation nhất quán. Không dựa thứ tự mặc định của list sách; query rõ ORDER BY khi cần thứ tự.', 'android'],
    ['Cập nhật cấu hình Preferences DataStore', 'Tạo một Store bằng preferencesDataStore(name = "reader") trên Context top-level, inject DataStore<Preferences> vào lớp này.',
      `import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import kotlinx.coroutines.flow.map

class ReaderSettings(private val store: DataStore<Preferences>) {
    private val compact = booleanPreferencesKey("compact")
    val compactMode = store.data.map { it[compact] ?: false }
    suspend fun toggle() {
        store.edit { values -> values[compact] = !(values[compact] ?: false) }
    }
}`, 'Store trống phát false. toggle một lần lưu true và giá trị còn sau khi tạo lại owner đọc cùng store.',
      'Đọc–sửa–ghi nằm trong edit. Nếu parse/đọc lưu trữ lỗi, xử lý IOException phù hợp ở biên và giữ lỗi khác để chẩn đoán.', 'android'],
  ],
  applications: [
    ['Tìm hàng theo kho và quan hệ nhiều bảng', 'Room với khóa, index và truy vấn rõ thứ tự.', 'Cần schema/version migration. Tốc độ lookup phải cân với chi phí update và lưu index.'],
    ['Lưu cấu hình theme hoặc một tệp xuất', 'DataStore cho cấu hình nhỏ; file app-specific cho blob không cần query.', 'DataStore không thay relational query. File cần phiên bản/atomicity riêng và đường đi IO.'],
  ],
  mistakes: [
    ['Thêm NOT NULL không default khi đã có rows.', 'Hàng cũ không thỏa schema mới.', 'Đặt default/backfill có chủ đích và test migration v1→v2.'],
    ['Dùng fallback phá schema cho dữ liệu người dùng.', 'Database có thể bị drop và tạo lại.', 'Định nghĩa đường migration, test giữ dữ liệu và xem lại rollback.'],
  ],
  practices: ['Sao lưu/export schema cùng thay đổi migration.', 'Test nullability, khóa trùng, foreign key, rows cũ và ca lỗi transaction.', 'Chọn storage theo durability và hình dạng truy vấn.'],
  summary: ['Room phù hợp dữ liệu quan hệ, DataStore cho cấu hình nhỏ, file cho payload opaque.', 'Migration cần kiểm cả schema lẫn dữ liệu.'],
  glossary: [['Foreign key', 'Ràng buộc giá trị bảng con phải có khóa tương ứng ở bảng cha, theo policy update/delete.'], ['Backfill', 'Điền dữ liệu cho hàng hiện có khi nâng schema.']],
  references: [['Android Room relationships', 'https://developer.android.com/training/data-storage/room/relationships'], ['Android Room migrations', 'https://developer.android.com/training/data-storage/room/migrating-db-versions'], ['Android DataStore', 'https://developer.android.com/topic/libraries/architecture/datastore'], ['Android App-specific files', 'https://developer.android.com/training/data-storage/app-specific']],
  exercises: [
    ['Thêm cột trạng thái lưu', 'Trong ứng dụng Room tự tạo, dựng bảng Note v1 có id TEXT PRIMARY KEY và name TEXT NOT NULL. Tạo một hàng cũ, tăng version lên 2, thêm @ColumnInfo(defaultValue = "0") val archived: Boolean vào entity. Register Migration trong Room.databaseBuilder.',
      'import androidx.room.migration.Migration\nimport androidx.sqlite.db.SupportSQLiteDatabase\n\nfun migrationForNotes(): Migration = Migration1To2',
      'Sau migration, hàng cũ giữ nguyên id/name và archived là false.',
      'object Migration1To2 : Migration(1, 2) {\n    override fun migrate(db: SupportSQLiteDatabase) {\n        db.execSQL("ALTER TABLE Note ADD COLUMN archived INTEGER NOT NULL DEFAULT 0")\n    }\n}',
      'SQLite biểu diễn Boolean bằng integer trong schema này. Default của SQL và @ColumnInfo cần khớp. Dùng MigrationTestHelper với schema export để verify trên Android.', ['Room mở được v2.', 'Hàng cũ còn nguyên.', 'Không dùng destructive migration.'], 'android'],
    ['Ghi bản nháp nhỏ vào file riêng', 'Viết record bằng context.filesDir với tên cố định draft.txt và dispatch IO. Kiểm đọc lại bằng test thiết bị; ví dụ chỉ có một writer và không cần giữ bản cũ khi tiến trình dừng giữa ghi.',
      'import android.content.Context\nimport java.io.File\nimport kotlinx.coroutines.Dispatchers\nimport kotlinx.coroutines.withContext\n\nsuspend fun roundTrip(context: Context): String {\n    record(context, "Draft")\n    return withContext(Dispatchers.IO) { File(context.filesDir, "draft.txt").readText() }\n}',
      'roundTrip trả Draft. File thuộc private app directory.',
      'suspend fun record(context: Context, text: String) = withContext(Dispatchers.IO) {\n    File(context.filesDir, "draft.txt").writeText(text)\n}',
      'IO không nằm trên giao diện thread. Với dữ liệu không được phép ghi dở, dùng cơ chế atomic write/thay file hoặc database transaction.', ['Tên file cố định trong app-specific storage.', 'Đọc và ghi ngoài Main.', 'Thử lỗi không gian lưu trữ.'], 'android'],
  ],
  interviews: [
    ['Migration test khác test fresh install?', 'Fresh install tạo trực tiếp schema mới. Migration phải bắt đầu với DB version cũ có rows, kiểm schema đích và dữ liệu giữ đúng.'],
    ['Khi nào DataStore, khi nào Room?', 'DataStore cho cấu hình nhỏ; Room khi cần query/partial update, bảng và quan hệ.'],
    ['Vì sao relation read có @Transaction?', 'Room có thể thực hiện nhiều query để tạo quan hệ; transaction giữ chúng cùng một lần đọc nhất quán.'],
  ],
  quiz: [
    choice('migration', 'Bạn đổi cấu trúc cơ sở dữ liệu Room và cần giữ dữ liệu hiện có của người dùng. Nên làm gì?', 'Khai báo migration và kiểm dữ liệu cũ.', [['Migration có test', 'Kiểm cả schema và rows cũ.'], ['Destructive fallback mặc định', 'Có thể xóa dữ liệu.']], [0], 'single', undefined, true),
    truth('orderby', 'Câu `SELECT` không có `ORDER BY` luôn trả các hàng theo thứ tự khóa chính.', false, 'SQL không cam kết thứ tự đó nếu thiếu ORDER BY.', 'Chỉ định thứ tự khi behavior dựa vào nó.'),
    fill('transaction', 'Room dùng annotation nào để đặt các truy vấn đọc một đối tượng và dữ liệu quan hệ của nó trong cùng giao dịch? Nhập tên, có thể kèm `@`.', ['Transaction', '@Transaction'], '`@Transaction` giúp các lần đọc quan hệ dùng một trạng thái cơ sở dữ liệu nhất quán.'),
    choice('cfg', 'Bạn muốn lưu tùy chọn cỡ chữ và theo dõi thay đổi qua Flow. Trong hai lựa chọn, cách nào phù hợp?', 'DataStore phù hợp preference nhỏ.', [['Preferences DataStore', 'Có Flow cập nhật.'], ['Tạo một bảng lớn cho mọi byte file', 'Không phù hợp hình dạng dữ liệu này.']], [0]),
    choice('files', 'Những nhận định nào đúng về việc lưu tệp trong Android?', 'Storage dùng theo vòng đời và cost.', [['cacheDir có thể bị dọn', 'Không lưu dữ liệu không tái tạo ở đó.'], ['File I/O blocking nên dời khỏi Main', 'Giữ main-safe.'], ['filesDir luôn còn sau gỡ cài đặt ứng dụng', 'App-specific bị xóa khi uninstall.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-column', 'Bảng đã có dữ liệu. Bạn cần thêm một cột `NOT NULL` và giữ các hàng cũ. Migration phải làm gì?', 'Cần giá trị cho các row cũ.', [['Default hợp lý hoặc backfill có kiểm thử', 'Rows thỏa constraint mới.'], ['Chỉ đổi Kotlin data class', 'Không cập nhật SQLite schema trên thiết bị.']], [0], 'single', undefined, true),
    truth('retry-foreign', 'Khóa ngoại có thể ngăn việc thêm bản ghi con tham chiếu đến một bản ghi cha không tồn tại.', true, 'Đây là constraint database.', 'Có thêm action delete/update tùy schema.'),
    fill('retry-dao', 'Room dùng annotation nào cho interface chứa phương thức truy cập dữ liệu? Nhập tên, có thể kèm `@`.', ['Dao', '@Dao'], '@Dao xác định data access object.'),
    choice('retry-file', 'Bạn muốn lưu tạm một tệp nhị phân có thể tải lại, không cần truy vấn bằng cơ sở dữ liệu. Nên lưu ở đâu?', 'Cache file đủ nếu mất có thể tải lại.', [['cacheDir theo chính sách cache', 'Phù hợp dữ liệu tái tạo.'], ['SavedStateHandle', 'Không thích hợp blob lớn.']], [0]),
    choice('retry-multiwrite', 'Hai bản ghi phải được cập nhật cùng nhau. Nếu có lỗi thì cả hai phải giữ nguyên. Dùng cơ chế nào?', 'Transaction gom hiệu ứng.', [['Một transaction database', 'Failure có thể rollback group.'], ['Hai cập nhật tách riêng không có bù trừ', 'Có thể trạng thái nửa chừng.']], [0]),
  ],
  cards: [['storage-choice', 'Room, DataStore và file chọn khi nào?', 'Quan hệ/query, cấu hình nhỏ, và payload/file opaque.'], ['migration-proof', 'Bằng chứng chính để tin migration?', 'Kiểm schema đích và rows từ DB cũ sau chuyển, không chỉ fresh install.']],
})
