import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";

module {
  type OldActor = {};

  type Picture = {
    id : Nat;
    objectId : Blob;
    uploader : Principal;
    uploadedAt : Int;
    filename : Text;
  };

  type NewActor = {
    pictures : List.List<Picture>;
    state : { var nextPictureId : Nat };
    accessControlState : AccessControl.AccessControlState;
  };

  public func migration(_ : OldActor) : NewActor {
    {
      pictures = List.empty<Picture>();
      state = { var nextPictureId = 0 };
      accessControlState = AccessControl.initState();
    };
  };
};
