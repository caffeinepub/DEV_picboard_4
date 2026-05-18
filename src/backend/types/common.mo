import Time "mo:core/Time";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type UserId = Principal;
  public type Timestamp = Int; // Time.now() returns Int (nanoseconds)

  /// Metadata stored per uploaded picture.
  public type Picture = {
    id : Nat;
    objectId : Storage.ExternalBlob;
    uploader : UserId;
    uploadedAt : Timestamp;
    filename : Text;
  };
};
