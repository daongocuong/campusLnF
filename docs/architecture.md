# Campus Lost & Found Architecture

## 1. Tong quan

Campus Lost & Found la backend cho he thong giup sinh vien va nhan vien trong truong dang do bi mat, dang do nhat duoc, tim kiem ket qua phu hop, xac minh chu so huu va to chuc ban giao do vat.

Pham vi hien tai da co nen tang kien truc, schema PostgreSQL/Flyway, JPA mapping, repository foundation va JWT authentication/authorization. He thong chua trien khai day du business logic lost/found, claim flow, matching, notification delivery hoac admin APIs.

## 2. Ly do chon Modular Monolith

Modular Monolith phu hop cho MVP vi backend van la mot ung dung Spring Boot duy nhat, nhung code duoc chia theo nghiep vu: `item`, `claim`, `handover`, `matching`, `user`, `admin` va cac module lien quan.

Cach nay giu van hanh don gian hon microservice, tranh can API Gateway, message broker va orchestration som, dong thoi van tao ranh gioi module ro de mo rong sau nay.

## 3. So do kien truc he thong

```mermaid
flowchart TD
    FE[React Frontend]
    BE[Spring Boot Modular Monolith]
    DB[(PostgreSQL 18)]
    DBA[pgAdmin 4]
    FS[File Storage]

    FE -->|REST API / JSON| BE
    BE -->|JPA / Hibernate| DB
    DBA --> DB
    BE --> FS
```

## 4. So do module

```mermaid
flowchart LR
    Auth --> User
    Item --> Category
    Item --> Location
    Matching --> Item
    Claim --> Item
    Claim --> User
    Handover --> Claim
    Notification --> User
    Admin --> User
    Admin --> Item
```

## 5. Danh sach module va trach nhiem

| Module | Trach nhiem |
| --- | --- |
| `common` | Cau hinh dung chung, response envelope, exception handling, security config, validation va utility. |
| `auth` | Dang ky, dang nhap, JWT, current user va cac thanh phan bao mat rieng cho xac thuc. |
| `user` | Thong tin nguoi dung, vai tro `USER`, `STAFF`, `ADMIN`, quyen so huu tai khoan. |
| `item` | Bai dang do mat/do nhat duoc, trang thai vat pham, tim kiem va filter. |
| `category` | Danh muc do vat. |
| `location` | Dia diem trong campus. |
| `matching` | Dieu phoi viec ghep ket qua giua bai lost va found bang rule/strategy. |
| `claim` | Yeu cau xac minh chu so huu va trang thai phe duyet. |
| `handover` | Lich ban giao, OTP va xac nhan hoan tra. |
| `notification` | Thong bao lien quan den match, claim va handover. |
| `storage` | Abstraction luu file qua `FileStorageService`; co the thay local bang Cloudinary/object storage. |
| `admin` | Nghiep vu quan tri nguoi dung, danh muc, dia diem, bai dang va cau hinh he thong. |

## 6. Quy tac phu thuoc giua cac tang

Huong phu thuoc trong moi module:

```text
Controller -> Service -> Repository -> Database
```

Quy tac:

- Controller chi nhan request, validate, goi service va tra response.
- Service xu ly nghiep vu, transaction va quyen truy cap.
- Repository chi truy cap du lieu.
- Entity khong duoc tra truc tiep qua API.
- Request DTO va Response DTO phai tach biet.
- Mapper phu trach chuyen doi giua DTO va Entity.
- Module khong truy cap tuy tien vao chi tiet noi bo cua module khac.
- Thanh phan dung chung dat trong `common`.
- Khong tao package `controller` hoac `service` chung cho toan bo project.

## 7. Role he thong

| Role | Y nghia |
| --- | --- |
| `USER` | Dang bai mat do, nhat duoc, tim kiem va gui yeu cau nhan do. |
| `STAFF` | Tiep nhan do, quan ly kho, xac minh claim va ban giao do. |
| `ADMIN` | Quan ly nguoi dung, danh muc, dia diem, bai dang va he thong. |

## 8. Luong nghiep vu trung tam

```text
Dang do bi mat hoac nhat duoc
-> Tim kiem va ghep ket qua phu hop
-> Gui yeu cau xac minh chu so huu
-> Phe duyet yeu cau
-> Tao lich ban giao va OTP
-> Xac nhan hoan tra do vat
```

## 9. Vong doi ItemStatus

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> MATCHED
    MATCHED --> CLAIM_PENDING
    CLAIM_PENDING --> HANDOVER_SCHEDULED
    HANDOVER_SCHEDULED --> RETURNED
    CLAIM_PENDING --> ACTIVE: Claim rejected
    ACTIVE --> EXPIRED
    ACTIVE --> CLOSED
    ACTIVE --> HIDDEN
```

Trang thai nen tang:

- `ACTIVE`: Bai dang dang hoat dong.
- `MATCHED`: He thong hoac nhan vien da tim thay ung vien phu hop.
- `CLAIM_PENDING`: Dang co yeu cau xac minh chu so huu.
- `HANDOVER_SCHEDULED`: Claim duoc phe duyet va da co lich ban giao.
- `RETURNED`: Do vat da duoc hoan tra.
- `EXPIRED`: Bai dang het hieu luc.
- `CLOSED`: Bai dang duoc dong theo quy trinh.
- `HIDDEN`: Bai dang bi an khoi ket qua cong khai.

## 10. Luong ClaimStatus

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> NEED_MORE_INFORMATION
    NEED_MORE_INFORMATION --> PENDING
    PENDING --> APPROVED
    PENDING --> REJECTED
    PENDING --> CANCELLED
    APPROVED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
```

Trang thai:

- `PENDING`: Cho nhan vien xac minh.
- `NEED_MORE_INFORMATION`: Can them bang chung hoac thong tin.
- `APPROVED`: Yeu cau duoc chap nhan.
- `REJECTED`: Yeu cau bi tu choi.
- `CANCELLED`: Nguoi gui hoac he thong huy yeu cau.

## 11. Luong HandoverStatus

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED
    SCHEDULED --> COMPLETED
    SCHEDULED --> CANCELLED
    SCHEDULED --> EXPIRED
    COMPLETED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
```

Trang thai:

- `SCHEDULED`: Da tao lich ban giao.
- `COMPLETED`: Da xac nhan hoan tra thanh cong.
- `CANCELLED`: Lich bi huy.
- `EXPIRED`: Lich hoac OTP het hieu luc.

## 12. Du lieu cong khai va du lieu bi mat

Du lieu cong khai co the hien thi cho nguoi dung khac: tieu de bai dang, mo ta da loc thong tin nhay cam, loai bai dang, danh muc, dia diem chung, thoi gian mat/nhat duoc va anh cong khai.

Du lieu bi mat khong duoc tra trong response cong khai: so dien thoai, email noi bo, OTP, bang chung claim, ghi chu xac minh cua staff, audit fields noi bo va thong tin dinh danh khong can thiet.

## 13. Khong tra Entity truc tiep qua API

API phai tra Response DTO qua `ApiResponse<T>`. Entity chi la mo hinh persistence, co the chua quan he, truong noi bo, lazy proxy hoac du lieu nhay cam. Mapper chiu trach nhiem chuyen doi giua Entity va DTO.

## 14. Khong xoa cung du lieu nghiep vu

Du lieu nghiep vu nhu bai dang, claim, handover va notification khong nen bi hard delete trong luong thong thuong. Uu tien status, hidden flag, cancelled/closed state hoac audit metadata de giu lich su xu ly va tranh mat dau vet tranh chap.

## 15. Cong nghe chua su dung trong MVP

MVP khong su dung:

- Microservice.
- API Gateway.
- Kafka.
- RabbitMQ.
- Redis.
- Elasticsearch.
- Kubernetes.
- WebSocket.
- AI hoac Machine Learning.
- Event Sourcing.

## 16. Huong mo rong tuong lai

- Hoan thien API lost/found, claim, handover va notification.
- Hoan thien `FileStorageService` voi upload flow, sau do co the thay bang Cloudinary hoac object storage.
- Them matching strategy co diem so dua tren category, location, thoi gian, mo ta va anh minh chung.
- Them audit metadata va soft-delete policy.
